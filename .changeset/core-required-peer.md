---
"@softistx/telemetry-hono": minor
"@softistx/telemetry-httpyz": minor
"@softistx/telemetry-logging": minor
"@softistx/telemetry-mongo": minor
"@softistx/telemetry-otlp": minor
---

`@softistx/telemetry` is now a required peer (`>=0.5.1 <1.0.0`), no longer a
dependency, so an application holds one copy of the core and one
`AsyncLocalStorage`.

**What to do:** install the core beside the integration, as the README shows
(`bun add @softistx/telemetry @softistx/telemetry-hono`). Bun, npm and pnpm
install a missing peer on their own; Yarn does not.
