# @nxgt/telemetry

## 0.5.3

### Patch Changes

- [#93](https://github.com/softistx/telemetry/pull/93) [`d021731`](https://github.com/softistx/telemetry/commit/d0217313a587c72cd6b8ef2c336e090e61b834d5) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The declarations now import each other with the `.js` extension, so a project
  that resolves modules with `nodenext` finds every exported name (before, they
  failed with TS2305 "has no exported member"). Declaration maps are no longer
  shipped. Nothing to change in your code.

## 0.5.2

### Patch Changes

- [#90](https://github.com/softistx/telemetry/pull/90) [`63c50f4`](https://github.com/softistx/telemetry/commit/63c50f4a415255452cc0da8752e5e222ec05ab67) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Each package ships a `docs/` folder: an index and a troubleshooting page headed by the messages you see.

## 0.5.1

### Patch Changes

- [#79](https://github.com/softistx/telemetry/pull/79) [`e372f07`](https://github.com/softistx/telemetry/commit/e372f078f9c4c568dbcb9fde88cae386b201ceda) Thanks [@SteveGT96](https://github.com/SteveGT96)! - publish publicly on npmjs

## 0.5.0

### Minor Changes

- [#63](https://github.com/softistx/nxgt-telemetry/pull/63) [`cf70d7b`](https://github.com/softistx/nxgt-telemetry/commit/cf70d7b3578cef2c982bdd02c30cd15afc7473a6) Thanks [@SteveGT96](https://github.com/SteveGT96)! - `activeSpan()` returns the writable `SpanScope` of the span open right here (the equivalent of OpenTelemetry's `getActiveSpan()`), so a library running under a host's span can set attributes, add events and record an exception on it. It is `undefined` when no span is open, nothing is installed or the trace is not sampled, so `activeSpan()?.attributes(...)` is a no-op then. `TelemetryContext` gains an optional `scope`.
  
  Use it to write attributes and events; `fail`, `status` and `name` change the host's span, so leave failure to the host unless the error is the operation that span is about. `currentSpan()` stays ids-only, to read. `stx-telemetry` (Kotlin): no Kotlin counterpart yet.

## 0.4.2

### Patch Changes

- [#54](https://github.com/softistx/nxgt-telemetry/pull/54) [`51f516e`](https://github.com/softistx/nxgt-telemetry/commit/51f516e3a7e2137724adf3484e576315dd299e66) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The `typescript` peer is now optional and accepts TypeScript 7 (`^6.0.3 || ^7.0.0`), so a JavaScript-only consumer is no longer asked to install it.

## 0.4.1

### Patch Changes

- [#49](https://github.com/softistx/nxgt-telemetry/pull/49) [`a888e1b`](https://github.com/softistx/nxgt-telemetry/commit/a888e1b16c1170f8372cb07d4dc50dd9c3ad6041) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Clear the `drainTimeout` timer once `drain()` and `close()` settle, instead of leaving it armed until it fires.

## 0.4.0

### Minor Changes

- [#46](https://github.com/softistx/nxgt-telemetry/pull/46) [`a149ee6`](https://github.com/softistx/nxgt-telemetry/commit/a149ee6f0f991776f4ed7478213a16f25181501a) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add `startSpan` (a `SpanHandle`: a span that outlives its block, with an idempotent `end()` and `run(fn)`, optionally continuing a `traceparent`), `spanSync` (a span around a synchronous function that keeps its result as it is and ends on settle for a thenable), `memoryExporter` (spans and logs kept for a test) and `Telemetry.flush()` (ship the backlog without closing). The README now says which of `continuing`'s header and an ambient span wins, and that `fail` keeps the first failure.

### Patch Changes

- [#45](https://github.com/softistx/nxgt-telemetry/pull/45) [`620e8b6`](https://github.com/softistx/nxgt-telemetry/commit/620e8b6e7514a0e8bcb5111da190ba3e1933bbaf) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Published publicly on npmjs (`publishConfig` registry `https://registry.npmjs.org`, access `public`): install with `bun add @softistx/telemetry` and no registry token. The other `@softistx/telemetry-*` packages stay private on npm.softistx.com.

## 0.3.0

### Minor Changes

- [#35](https://github.com/softistx/nxgt-telemetry/pull/35) [`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The package moved from `@nxgt/telemetry` (npm) to `@softistx/telemetry` on GitHub Packages, private. Nothing in the API changed: replace `@nxgt/telemetry` with `@softistx/telemetry` in your imports and `package.json`, and add the `@softistx` scope to `bunfig.toml` with a token that has `read:packages`. `@nxgt/telemetry` gets no new version.

## 0.2.2

### Patch Changes

- [#18](https://github.com/softistx/nxgt-telemetry/pull/18) [`ab4c137`](https://github.com/softistx/nxgt-telemetry/commit/ab4c137106fd8dbc87f2c35f074a9584130ba0b2) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Compiled with the strict base config (`exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`, `useDefineForClassFields` and the rest). The emitted declarations are unchanged; the JavaScript now declares class fields instead of assigning them in the constructor, with identical behaviour.

## 0.2.1

### Patch Changes

- [#13](https://github.com/softistx/nxgt-telemetry/pull/13) [`1c30c8a`](https://github.com/softistx/nxgt-telemetry/commit/1c30c8a84a9aab5945b3e2ba827a51047a33afb6) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Document usage: a step-by-step **Usage** section, from `createTelemetry` to an
  awaited `close`, with a recipe for collecting signals in a test.

## 0.2.0

### Minor Changes

- [#1](https://github.com/softistx/nxgt-telemetry/pull/1) [`e1132e5`](https://github.com/softistx/nxgt-telemetry/commit/e1132e5566711fe7637893fac7c382e82dab720a) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add the telemetry root, the context and the export pipeline.
  
  `createTelemetry(service, options)` builds a telemetry from its resource, its
  sampler and its exporters; `install()` makes it the one a logger or a span finds
  with nothing in scope, and `close()` — which must be awaited — ships the backlog
  and closes the exporters. `drainTimeout` bounds the whole of it, the exporters'
  own `close` included, so neither a collector that stopped answering nor an
  exporter that will not let go of its socket can keep a process alive.
  
  The current span and the inherited attributes travel in an `AsyncLocalStorage`,
  so they survive any number of `await`s, reach everything started inside a span,
  and never leak into a sibling task. `withAttributes` at the top level of an
  application, before any span, opens a context from the installed telemetry
  rather than dropping what it was given. `withTelemetry`, `withAttributes`,
  `currentSpan` and `currentTraceparent` are the verbs; a telemetry in scope beats
  the installed default.
  
  `Exporter` is one function over a batch, called from a single consumer that
  never runs two exports at once. Writing a signal is synchronous and total: the
  queue is unbounded, an exporter that throws is reported and the next one still
  receives the batch, and a signal written after `close()` is dropped rather than
  raised. `consoleExporter()` is the first exporter.

- [#3](https://github.com/softistx/nxgt-telemetry/pull/3) [`43bcd01`](https://github.com/softistx/nxgt-telemetry/commit/43bcd01665111c1638cc2481d6a34f3075c090f4) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add `jsonLinesExporter` and `fileExporter`, and the rotation behind it.
  
  `jsonLinesExporter()` writes one JSON object per signal per line — what `jq`, a
  log shipper and a collector's file receiver all read. `fileExporter({ path })`
  writes the same format to a file and rotates it.
  
  Rotation is **epoch-aligned**: `every: 24h` rolls at UTC midnight, which is what
  somebody reading yesterday's file expects, rather than 24 hours after a restart.
  The exporter **appends**, and reads the current period from the file's
  modification time, so a service that restarts hourly still rolls once a day. An
  **empty file is never rolled** — rolling one produces an empty archive and
  resets the period, so an idle service would accumulate a directory of nothing —
  and `close()` rolls nothing, because a rolled file is a finished period and a
  shutdown is not one. `keep` orders archives by the stamp and collision number
  it parses out of each name rather than by the name as text — inside one second
  `-9` is newer than `-12` as text — and only ever matches this file's own
  archives.
  
  `fileExporter` owns its path: it is the one stateful exporter here, so give each
  path exactly one. Concurrent batches are serialised internally, and any failure
  throws away what it remembered, so an external `logrotate`, a truncation or a
  full disk costs the batch it happened on and nothing after it.
  
  Neither line format carries the resource: a file belongs to one service.
  
  The decisions are exported separately as `rotationDue`, `rolledName`,
  `rolledOf` and `prunable`, so an exporter that writes its own files can reuse
  them without reimplementing the one rule that is easy to get wrong.

- [#5](https://github.com/softistx/nxgt-telemetry/pull/5) [`4fb6bd0`](https://github.com/softistx/nxgt-telemetry/commit/4fb6bd06d848df102cab312241661e4bde6834f8) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add `SpanScope.fail(failure)`, for recording a failure the span will not see
  thrown.
  
  A block that throws is already recorded without it. This exists for the
  frameworks that **catch**: Hono turns a handler's exception into a 500 and hands
  the middleware a normal return with the failure on `c.error`, so the only thing
  that knows what went wrong is that field. Without a way to hand it over, the
  span carries a status and no `exception.type` — which is the one thing a trace
  is read for.
  
  The first failure wins, so a framework that catches and then rethrows its own
  wrapper cannot replace the one nearest the cause. The cost is that an early
  `fail()` for something the block recovered from hides a later, unrelated
  exception, so it is for the failure the span is about. Like everything else on a
  scope it is synchronous and cannot throw, and it honours `stackTraces` and the
  abort rule exactly as a thrown failure does.
  
  **`stx-telemetry` has no counterpart**, and does not need one: Ktor's pipeline
  rethrows, so the span sees the exception itself. This is an addition on this
  side, not a vocabulary change — the severities, kinds, statuses, `traceparent`
  rules, sampling rule, attribute names and OTLP mapping are all untouched.

- [#2](https://github.com/softistx/nxgt-telemetry/pull/2) [`a48048e`](https://github.com/softistx/nxgt-telemetry/commit/a48048ece10a02f3b62042f2640743301cadb415) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add `span`, `continuing` and the logger — the two verbs that produce signals.
  
  `span(name, options?, block)` opens a span around a block; `continuing(header,
  …)` does the same for a trace a caller already started, and an unusable header
  starts a fresh trace rather than failing a request. A child carries its parent's
  trace id and points at its span id, so a backend draws a tree rather than a
  list. The sampler is asked **once, for the root**: below one the answer is
  inherited, which is what keeps a trace whole instead of missing its middle.
  A span never swallows — a failure marks it `error`, or `cancelled` for an
  `AbortError` or a `TimeoutError`, and is rethrown.
  
  `createLogger(source)` writes lines that carry the current span and the
  attributes in scope without being told. `event(name, schema?)` declares an event
  type over any Standard Schema — Zod, Valibot, ArkType, none of them a dependency
  — and emits **what the schema returned**, so a field nobody declared never
  reaches a log. Nothing on this path can fail: no telemetry installed, a schema
  that refuses the input or answers asynchronously, a lazy message that throws —
  the line still comes out, marked, or is dropped in silence.
  
  Nothing on either path can be made to throw by the value it is given. A getter
  that raises, an `ownKeys` or `getPrototypeOf` trap, a revoked Proxy, an `Error`
  subclass whose `name` getter throws: each is read defensively, because the value
  comes out of a `catch` block. A span records its failure and rethrows **that**
  failure, never one of its own. `exception.type` is the class name, and an
  `Error` from another realm keeps its message.
  
  Logs are not sampled. A log of an unsampled trace still comes out, carrying its
  `traceId`, because a log dropped because its trace was not kept is a log missing
  at precisely the moment somebody is reading logs.

### Patch Changes

- [#11](https://github.com/softistx/nxgt-telemetry/pull/11) [`ac5e971`](https://github.com/softistx/nxgt-telemetry/commit/ac5e971a90f107259ffef5cd21a2f5e7a1ae6593) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add a **Concepts** section to the README: every word the library uses —
  telemetry, resource, signal, trace, span and its scope, kind, status and events,
  span context, the detached context, `traceparent` propagation, the context,
  attributes and their inheritance, loggers and severity, log records, declared
  events, error info, sampling, exporters and the pipeline — each defined once,
  with the smallest example that shows it.
