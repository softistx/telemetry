# Troubleshooting @softistx/telemetry-hono

Each entry is headed by the message or the symptom you see.

## `c.get('span')` or `c.get('telemetry')` is `undefined`

`traced` refused the request, so the middleware set nothing on it, or the route
was registered before `app.use('*', tracing)`. Use `c.get('span')?.…`, and
register the middleware first.

## A 4xx request is not marked as failed

By design: a 4xx is the client's mistake and the span is ok; a 5xx or a throw
marks it as an error.

## The last requests before a shutdown are missing

The middleware does not close anything for you.

```ts
process.on('SIGTERM', async () => {
  await tracing.telemetry.close();
  process.exit(0);
});
```
