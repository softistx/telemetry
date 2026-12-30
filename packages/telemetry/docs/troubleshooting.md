# Troubleshooting @softistx/telemetry

Each entry is headed by the message or the symptom you see.

## `[telemetry] export failed`

An exporter threw and no `onExportError` was given, so the default prints the
failure to `console.error`. The application goes on; that batch is lost for
that exporter. Read the printed error, and pass `onExportError` to `telemetry()`
to send it to your own reporting.

## `[telemetry] the backlog did not ship within <ms>ms; flush gave up waiting` (or `closing anyway`)

An exporter is slower than the signals arrive, or does not answer, and
`drainTimeout` ran out. `flush()` returns; `close()` closes. Check the
exporter's destination, or raise `drainTimeout`.

## `RangeError: A sampling ratio is between 0 and 1, not <ratio>`

`ratioSampler(ratio)` got a number outside 0 to 1, `NaN` included, often an
unparsed environment variable. It is thrown at construction.

```ts
ratioSampler(Number(process.env.TRACE_RATIO ?? '1'));
```

## `[telemetry] <n> archives of <path> already share this second`

`fileExporter` could not find a free name for a rotated file: the file is being
rotated many times a second. Raise the size at which it rotates.

## Nothing comes out, and no error

No telemetry is installed, or the logger writes to a detached scope: calls are
then silent by design. Call `telemetry({ service, exporters })` before the code
that logs. A span of an unsampled trace is not emitted either, while its logs
still are.

## The last lines before a shutdown are missing

`close()` was not awaited, or `process.exit()` ran before it resolved.

```ts
process.on('SIGTERM', async () => {
  await t.close();
  process.exit(0);
});
```

## `currentSpan()` is `undefined` inside a span, or logs carry no `traceId`

Two copies of `@softistx/telemetry` are installed, each with its own context, or
a bundler replaced `node:async_hooks` with an empty module. Check with
`bun pm ls --all | grep @softistx/telemetry` (or your package manager's `why`)
and keep one version; the integration packages take it as a required peer.

## A span is missing

A handle from `startSpan` that is never ended is never emitted: call `end()` on
success, error and abort. What is written to a span after it ended is dropped.
