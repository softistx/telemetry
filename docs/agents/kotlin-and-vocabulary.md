# Kotlin counterpart and shared vocabulary

## What differs from the Kotlin, and why

Copy the Kotlin's *decisions*; do not copy its mechanisms. These five are the
only places the two are allowed to diverge, and each one has a reason in the
runtime.

| `stx-telemetry` | here | because |
| --- | --- | --- |
| `CoroutineContext.Element` plus a `ThreadContextElement` mirror | `AsyncLocalStorage` | it is both halves at once; see decision 1 |
| `runBlocking` inside `close()` | `async close()` racing `drainTimeout` | nothing can block the event loop; see decision 5 |
| `Channel(UNLIMITED)` and a consumer coroutine | an array and one `.unref()`ed timer | JavaScript is single-threaded, so "no synchronisation, batch order is write order" is free. **`.unref()` matters**: a live timer keeps the process alive |
| `CancellationException` → `SpanStatus.Cancelled` | an `isAbort` predicate over `AbortError` | there is no coroutine cancellation; `Cancelled` is rare here |
| `@Serializable` + `@SerialName` for a typed event | `event(name, schema)` over Standard Schema | see below |

**The typed event is the one that needs care.** The Kotlin argument is that
declaring what you log makes *choosing what is logged the same act as writing the
code*, rather than a redaction list somebody has to keep up to date — a
`toString()` of a domain object logs the field added next quarter, card number
included, and nobody finds out, because a log that says too much still looks
like a working log.

`event('checkout.charged', schema)` keeps that: it validates through Standard
Schema and emits **the validated value**, so an object schema's unknown keys are
gone. Zod, valibot and arktype all satisfy it and none of them is a dependency
here. When validation fails, or returns a promise, the call still logs — with
the readable scalar fields and `telemetry.event.invalid` set — because of
decision 3.

## The vocabulary, which is shared and not up for local change

- **Four severities**: `debug` 5, `info` 9, `warn` 13, `error` 17. There is no
  `trace` level; sub-debug detail is an attribute on a span.
- **Span kinds**: `internal` 1, `server` 2, `client` 3, `producer` 4,
  `consumer` 5. **Statuses**: `ok`, `error`, `cancelled`.
- **`traceparent`**: rendered `00-<32 hex>-<16 hex>-<01|00>`. Parsing **returns
  null, never throws**, on fewer than four parts, a version that is not two
  characters, version `ff`, an id that is the wrong length or all zeros or not
  lowercase hex, or flags that are not hex. Later versions are accepted and
  their extra fields ignored. There is no `tracestate`.
- **An attribute is a scalar**, or a list of scalars — that is what a backend
  can index, filter and group by, and what OTLP accepts. Anything with structure
  is an event type. The coercion never refuses a value; its last resort is
  `String(value)`, because a log call must not fail.
- **Attributes are inherited**: those given to `span()` and `withAttributes()`
  reach the logs and spans nested inside. `scope.attribute()` is that span only.
  Merging is left-then-right, and the right wins.
- **Semantic names**: `service.name`, `service.version`,
  `deployment.environment.name`; `http.request.method`, `url.path`,
  `http.route`, `http.response.status_code`; `exception.type`,
  `exception.message`, `exception.stacktrace`. A server span is named
  `"<METHOD> <route template>"`, and the template is only known **after**
  routing, so the span is renamed then.
- **Defaults**: `batch` 512, `linger` 1 s, `drainTimeout` 10 s, `minimum`
  `info`, `stackTraces` true, sampler `alwaysSample`.
- **Ids come from `crypto.getRandomValues`**, never `Math.random()`.
