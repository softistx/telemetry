# Troubleshooting @softistx/telemetry-httpyz

Each entry is headed by the message or the symptom you see.

## No `traceparent` header is sent

No telemetry is installed in the process, so there is no context to propagate.
Call `telemetry()` at start-up, and check that one copy of
`@softistx/telemetry` is installed.

## My `traceparent` header was replaced

The plugin writes the header of the span it opens. Continue an incoming trace
on the telemetry side (`continuing`) instead of setting the header by hand.

## A secret shows up in `url.full`

`url.full` keeps the query string. Send credentials in headers, not in the URL.

## A validation error is not on the client span

The span covers one attempt on the wire. What httpyz raises after the reply
(`ValidationError`, `UndeclaredStatusError`, `ReplyStatusError`) happens after
it ended: log it where you catch it.
