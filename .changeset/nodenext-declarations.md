---
"@softistx/telemetry": patch
"@softistx/telemetry-hono": patch
"@softistx/telemetry-httpyz": patch
"@softistx/telemetry-logging": patch
"@softistx/telemetry-mongo": patch
"@softistx/telemetry-otlp": patch
---

The declarations now import each other with the `.js` extension, so a project
that resolves modules with `nodenext` finds every exported name (before, they
failed with TS2305 "has no exported member"). Declaration maps are no longer
shipped. Nothing to change in your code.
