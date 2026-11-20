---
'@softistx/telemetry': minor
---

`activeSpan()` returns the writable `SpanScope` of the span open right here (the equivalent of OpenTelemetry's `getActiveSpan()`), so a library running under a host's span can set attributes, add events and record an exception on it. It is `undefined` when no span is open, nothing is installed or the trace is not sampled, so `activeSpan()?.attributes(...)` is a no-op then. `TelemetryContext` gains an optional `scope`.

Use it to write attributes and events; `fail`, `status` and `name` change the host's span, so leave failure to the host unless the error is the operation that span is about. `currentSpan()` stays ids-only, to read. `stx-telemetry` (Kotlin): no Kotlin counterpart yet.
