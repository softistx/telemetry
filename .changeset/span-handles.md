---
'@softistx/telemetry': minor
---

Add `startSpan` (a `SpanHandle`: a span that outlives its block, with an idempotent `end()` and `run(fn)`, optionally continuing a `traceparent`), `spanSync` (a span around a synchronous function that keeps its result as it is and ends on settle for a thenable), `memoryExporter` (spans and logs kept for a test) and `Telemetry.flush()` (ship the backlog without closing). The README now says which of `continuing`'s header and an ambient span wins, and that `fail` keeps the first failure.
