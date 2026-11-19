---
'@softistx/telemetry': patch
---

Clear the `drainTimeout` timer once `drain()` and `close()` settle, instead of leaving it armed until it fires.
