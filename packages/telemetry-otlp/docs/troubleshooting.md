# Troubleshooting @softistx/telemetry-otlp

Each entry is headed by the message or the symptom you see.

## `[telemetry] <url> did not answer for <signal> after <n> attempt(s)`

`OtlpUnreachableError`: nothing answered. Check the `endpoint` (the base URL,
without `/v1/traces`), the network and the collector. The batch is lost after
the last attempt.

## `[telemetry] <url> refused <signal> with <status> after <n> attempt(s): <body>`

`OtlpRefusedError`: the collector answered 408, 429, 500, 502, 503 or 504 on
every attempt. It is overloaded or failing; `Retry-After` is not read.

## `[telemetry] <url> rejected <signal> with <status>: <body>`

`OtlpRejectedError`: a status that a retry cannot fix. 401 or 403: set the
collector's authorization in `headers`. 404: the `endpoint` already holds a
signal path. 413: send smaller batches.

## `[telemetry] neither the logs nor the traces of this batch arrived`

An `AggregateError` holding both failures; read each of them.

## The collector answers 200 but records are missing

It reported a partial success. Pass `onPartialSuccess` to see how many records
it dropped and why.
