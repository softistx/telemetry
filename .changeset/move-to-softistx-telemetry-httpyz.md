---
'@softistx/telemetry-httpyz': minor
---

The package moved from `@nxgt/telemetry-httpyz` (npm) to `@softistx/telemetry-httpyz` on GitHub Packages, private. Nothing in the API changed: replace `@nxgt/telemetry-httpyz` with `@softistx/telemetry-httpyz` in your imports and `package.json`, and add the `@softistx` scope to `bunfig.toml` with a token that has `read:packages`. `@nxgt/telemetry-httpyz` gets no new version. The optional peer \`@nxgt/httpyz\` is now \`@softistx/httpyz\` (\`>=0.6.0 <0.7.0\`).
