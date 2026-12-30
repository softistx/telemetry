---
name: use-telemetry
description: >-
  Wire and use @softistx/telemetry and its integrations in an application:
  pick the package by need (the core for spans and logs, the Hono middleware,
  the httpyz plugin, winston, Mongo, OTLP), install the required core peer and
  respect the invariants (one copy of the core, close awaited, no loop
  between an exporter and what it instruments). This is the index: the
  packages ship the detail. Use when an app depends on any
  @softistx/telemetry* package; when it adds tracing, structured logs, a
  traceparent, or an exporter; or when signals are missing or an error starts
  with [telemetry].
---

# Skill: Use the telemetry packages

This skill is the index: which package, which invariants, which traps. The
detail lives in what each package ships, and **the installed copy is the one
that matches the app's version**. Read it there, never from memory.

```
node_modules/@softistx/<pkg>/README.md                 the guide: read before writing code
node_modules/@softistx/<pkg>/docs/README.md            which section to read when
node_modules/@softistx/<pkg>/docs/troubleshooting.md   errors and symptoms
```

In a monorepo the packages may sit in a parent's `node_modules`: look up the
tree. [references/packages.md](references/packages.md) lists every package,
its entry points, peers and shipped pages.

## Choose the package

| Need | Package |
| --- | --- |
| Spans, logs, context, console and file exporters | `@softistx/telemetry` |
| A server span per Hono request | `@softistx/telemetry-hono` |
| A client span and `traceparent` on httpyz calls | `@softistx/telemetry-httpyz` |
| `traceId` on winston lines, winston in or out of the pipeline | `@softistx/telemetry-logging` |
| Signals stored in Mongo, spans for Mongo commands | `@softistx/telemetry-mongo` |
| Sending to an OpenTelemetry collector (OTLP/HTTP) | `@softistx/telemetry-otlp` |

## Wiring

1. Install the core and each integration: every integration takes
   `@softistx/telemetry` as a **required peer**, so the app holds one copy.
2. Call `telemetry({ service, version, exporters })` once at start-up (or let
   the Hono middleware do it).
3. Add the integrations where the app talks: the router, the HTTP client, the
   logger, the database.
4. Await `close()` on shutdown.

## Invariants

- One copy of `@softistx/telemetry`: two copies mean two current spans.
- With no telemetry installed, calls are silent and nothing throws.
- Writing a signal never throws into the application and never blocks it; an
  export failure goes to `onExportError`.
- A log is never sampled; a span is.
- An exporter never writes through what it instruments (a winston logger with
  the transport, the instrumented Mongo pool): that is a loop.

## Traps

- A `startSpan` handle that is never ended is never emitted.
- What is written to a span after it ended is dropped.
- `process.exit()` before `close()` resolves loses the last batch.
- Mongo spans need `monitorCommands: true` on the client.
- A bundler that empties `node:async_hooks` breaks context across `await`.

Each package's README has its full list under "Traps", and its errors are in
[troubleshooting](https://github.com/softistx/telemetry/blob/develop/packages/telemetry/docs/troubleshooting.md)
(one page per package).

## When the docs and the code disagree

The installed code is what runs: check `node_modules/@softistx/<pkg>/dist/*.d.ts`,
then open an issue on `softistx/telemetry` (anonymous: the repository is
public). Do not work around it silently.
