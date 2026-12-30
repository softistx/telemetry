# Troubleshooting @softistx/telemetry-logging

Each entry is headed by the message or the symptom you see.

## `[telemetry] this logger already has a telemetryTransport(), so exporting to it would be a loop`

`winstonExporter({ logger })` was given a logger that already sends its lines
into the pipeline. Pick one direction: the transport collects winston, the
exporter writes into winston. Use a separate logger for the exporter.

## Lines have no `traceId`

`telemetryFormat()` comes after a format that already serialised the line: put
it first. A format set on a transport instead of the logger does not get it
either.

```ts
winston.format.combine(telemetryFormat(), winston.format.json());
```

## Uncaught exceptions never reach telemetry

winston sends them only to transports listed for them: add the transport to
`exceptionHandlers` (and `rejectionHandlers`) with `handleExceptions: true`.
