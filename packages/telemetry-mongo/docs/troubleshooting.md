# Troubleshooting @softistx/telemetry-mongo

Each entry is headed by the message or the symptom you see.

## No spans for my queries

The driver emits command events only when asked. Create the client (or connect
mongoose) with `monitorCommands: true`.

```ts
new MongoClient(uri, { monitorCommands: true });
```

## The signals collection fills with spans of its own writes

The exporter writes through the client you instrumented, so each write is a new
signal. Give the exporter its own `uri`, or an uninstrumented client.

## `IndexOptionsConflict` on the signals collection

The retention index exists under the exporter's name with other options and
something else manages it. The exporter drops and recreates its own index when
`retention` changes; do not reuse its name, and restart the process after
changing the index by hand (it is checked once per exporter).

## A query on an attribute with a dot in its name matches nothing

Mongo reads a dot as a path. Use `$getField` in an aggregation:

```ts
{ $match: { $expr: { $eq: [{ $getField: { field: 'http.method', input: '$attributes' } }, 'GET'] } } }
```

## The first signals after start-up are missing

Mongo was not reachable yet: that batch failed and was reported through
`onExportError`; the next batch connects again.
