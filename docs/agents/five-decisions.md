# The five decisions

## The five decisions

Everything else follows from these. They are the library's reason to exist, and
a change that quietly breaks one is a bug even when the suite is green. The
`code-reviewer` agent checks each of them.

### 1. The current span lives in the AsyncLocalStorage, never in a global

`node:async_hooks`'s `AsyncLocalStorage` propagates through `await`, through
timers, through promise chains — into everything started inside a `span()`, out
of nothing, and it is readable **synchronously**. A module-level `let current`
would look right in development and start attributing one request's spans to
another under concurrency: a bug with no stack trace and no failing test, in the
tool meant to make such bugs visible.

The Kotlin library makes this argument against SLF4J's `ThreadLocal` MDC and
pays for it with a `ThreadContextElement`. In TypeScript the two halves come for
free, and the synchronous read is what lets `log.info()` stay a plain function —
a log written from a constructor, from a `catch` in ordinary code, or from a
callback still has to come out, and an async logger cannot be called from any of
them.

There is one module-level fallback, in `src/context/`, for a runtime with no
`node:async_hooks`. It is the browser path, where there is one request, and it
is the only place such a variable is allowed.

### 2. There is no OpenTelemetry SDK here

`@softistx/telemetry-otlp` speaks OTLP/HTTP itself: it is a JSON document and a
`fetch`. **No manifest in this repository may depend on `@opentelemetry/*`.**
The SDK would bring a context implementation this library exists to not have,
a dependency tree to hold it, and — under Bun — auto-instrumentation that
monkey-patches module loading and is not reliable there. Our Mongo spans come
from the driver's *public* command-monitoring events for the same reason.

OTLP is a wire format. Any collector that reads it reads us.

### 3. Writing a signal never waits and never fails

`log.*`, `SpanScope.attribute`, `SpanScope.event` and `Pipeline.post` are
synchronous, total functions. They push onto an unbounded buffer that one
consumer drains; a bounded queue would answer back-pressure by dropping signals
or by blocking the application, and neither is an answer. The consequences are
deliberate:

- **no telemetry installed** — the log is dropped in silence. A library that
  logs must work inside an application that has never heard of this one;
- **an exporter throws** — it goes to `onExportError`, and the next exporter
  still gets the batch. A collector being down is not a reason for a request to
  fail;
- **an event will not validate** — it is logged with the fields that could be
  read, never not at all.

A path from any of those four that can throw or `await` is a defect.

### 4. Sampling is decided once, by the root

The sampler is asked when a **root** span is created. The answer travels down
every child and out over the wire in the `traceparent`. A sampler consulted per
span produces traces missing their middles, and a gap in a trace looks like work
that never happened.

The decision is a function of the trace id, not a coin toss: `ratioSampler(0.1)`
in two services makes the **same** decision about the same trace. Two services
tossing independently at 10% keep a whole trace 1% of the time. The rule is the
OTel one — the low 64 bits of the trace id against `ratio × 2⁶⁴` — so we agree
with anything else that implements it.

**Logs are never sampled.** A log dropped because its trace was not kept is a
log missing at precisely the moment somebody is reading logs to find out what
happened. The `traceId` is attached either way, so an unsampled trace's logs
still group.

### 5. `close()` is asynchronous, and cannot be anything else

This is the one place the Kotlin library has something we cannot have. There,
`close()` blocks: a shutdown hook cannot suspend, and a close that returned
before the backlog shipped would lose exactly the signals a shutdown most needs
to explain itself. JavaScript has no way to block the event loop, so `close()`
returns a promise, races the drain against `drainTimeout`, and the application
has to `await` it — from a `SIGTERM`/`SIGINT` handler, or through
`await using`. A process that exits without awaiting it loses its last batch,
and the READMEs say so.
