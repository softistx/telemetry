---
'@softistx/telemetry-mongo': patch
---

The `mongodb` peer now accepts driver 8 (`>=7.0.0 <9`). `instrumentMongo` and
`mongoExporter` need no change: driver 8 emits the same command monitoring
events. Driver 8 itself asks for Node.js 22.24 or newer.
