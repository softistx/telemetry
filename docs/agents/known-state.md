# Known state

## Known state

`bun run test` is **654 pass, 0 fail**: `@softistx/telemetry` 257,
`@softistx/telemetry-otlp` 72, `@softistx/telemetry-hono` 44,
`@softistx/telemetry-httpyz` 40, `@softistx/telemetry-mongo` 67,
`@softistx/telemetry-logging` 62, scripts 112. It runs one process per package, then
the scripts' specs. Treat any failure as yours.

`@softistx/telemetry-mongo`'s specs run against a **real mongod**, downloaded once by
`mongodb-memory-server-core` into `.cache/mongodb` and cached in CI (`ci.yml`, `nightly.yml`) on the hash of
`packages/telemetry-mongo/test/server.ts`. That is deliberate: the behaviour the
exporter is built around — Mongo answering `IndexOptionsConflict` rather than
adopting a new `expireAfterSeconds` — is exactly what a double would have been
written to agree with.

`@softistx/telemetry` is complete: the vocabulary, the root, the context, the
pipeline, `span`/`continuing`, the logger, and the console, JSON-lines and file
exporters. `@softistx/telemetry-otlp` is complete: the two documents, the transport,
the retry policy and the three failures. `@softistx/telemetry-hono` is
complete: the server span, the `traceparent` continuation, the route rename and
the context variables. `@softistx/telemetry-httpyz` is complete: the client span,
the outgoing header and the 400 rule. `@softistx/telemetry-mongo` is complete: the
exporter, its TTL retention, and command-monitoring spans.
`@softistx/telemetry-logging` is complete: the format, the transport, the exporter
and the guard against wiring both halves at one logger. Every package of the
effort is written; what is left on the `feat/telemetry` integration branch is
the documentation slice and the end-to-end.
