# @nxgt/telemetry-otlp

## 0.4.1

### Patch Changes

- [#93](https://github.com/softistx/telemetry/pull/93) [`d021731`](https://github.com/softistx/telemetry/commit/d0217313a587c72cd6b8ef2c336e090e61b834d5) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The declarations now import each other with the `.js` extension, so a project
  that resolves modules with `nodenext` finds every exported name (before, they
  failed with TS2305 "has no exported member"). Declaration maps are no longer
  shipped. Nothing to change in your code.

## 0.4.0

### Minor Changes

- [#90](https://github.com/softistx/telemetry/pull/90) [`63c50f4`](https://github.com/softistx/telemetry/commit/63c50f4a415255452cc0da8752e5e222ec05ab67) Thanks [@SteveGT96](https://github.com/SteveGT96)! - `@softistx/telemetry` is now a required peer (`>=0.5.1 <1.0.0`), no longer a
  dependency, so an application holds one copy of the core and one
  `AsyncLocalStorage`.
  
  **What to do:** install the core beside the integration, as the README shows
  (`bun add @softistx/telemetry @softistx/telemetry-hono`). Bun, npm and pnpm
  install a missing peer on their own; Yarn does not.

### Patch Changes

- [#90](https://github.com/softistx/telemetry/pull/90) [`63c50f4`](https://github.com/softistx/telemetry/commit/63c50f4a415255452cc0da8752e5e222ec05ab67) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Each package ships a `docs/` folder: an index and a troubleshooting page headed by the messages you see.

## 0.3.4

### Patch Changes

- [#79](https://github.com/softistx/telemetry/pull/79) [`e372f07`](https://github.com/softistx/telemetry/commit/e372f078f9c4c568dbcb9fde88cae386b201ceda) Thanks [@SteveGT96](https://github.com/SteveGT96)! - publish publicly on npmjs
- Updated dependencies [[`e372f07`](https://github.com/softistx/telemetry/commit/e372f078f9c4c568dbcb9fde88cae386b201ceda)]:
  - @softistx/telemetry@0.5.1

## 0.3.3

### Patch Changes

- Updated dependencies [[`cf70d7b`](https://github.com/softistx/nxgt-telemetry/commit/cf70d7b3578cef2c982bdd02c30cd15afc7473a6)]:
  - @softistx/telemetry@0.5.0

## 0.3.2

### Patch Changes

- [#54](https://github.com/softistx/nxgt-telemetry/pull/54) [`51f516e`](https://github.com/softistx/nxgt-telemetry/commit/51f516e3a7e2137724adf3484e576315dd299e66) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The `typescript` peer is now optional and accepts TypeScript 7 (`^6.0.3 || ^7.0.0`), so a JavaScript-only consumer is no longer asked to install it.
- Updated dependencies [[`51f516e`](https://github.com/softistx/nxgt-telemetry/commit/51f516e3a7e2137724adf3484e576315dd299e66)]:
  - @softistx/telemetry@0.4.2

## 0.3.1

### Patch Changes

- [#45](https://github.com/softistx/nxgt-telemetry/pull/45) [`620e8b6`](https://github.com/softistx/nxgt-telemetry/commit/620e8b6e7514a0e8bcb5111da190ba3e1933bbaf) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Published publicly on npmjs (`publishConfig` registry `https://registry.npmjs.org`, access `public`): install with `bun add @softistx/telemetry` and no registry token. The other `@softistx/telemetry-*` packages stay private on npm.softistx.com.
- Updated dependencies [[`620e8b6`](https://github.com/softistx/nxgt-telemetry/commit/620e8b6e7514a0e8bcb5111da190ba3e1933bbaf), [`a149ee6`](https://github.com/softistx/nxgt-telemetry/commit/a149ee6f0f991776f4ed7478213a16f25181501a)]:
  - @softistx/telemetry@0.4.0

## 0.3.0

### Minor Changes

- [#35](https://github.com/softistx/nxgt-telemetry/pull/35) [`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The package moved from `@nxgt/telemetry-otlp` (npm) to `@softistx/telemetry-otlp` on GitHub Packages, private. Nothing in the API changed: replace `@nxgt/telemetry-otlp` with `@softistx/telemetry-otlp` in your imports and `package.json`, and add the `@softistx` scope to `bunfig.toml` with a token that has `read:packages`. `@nxgt/telemetry-otlp` gets no new version.

### Patch Changes

- Updated dependencies [[`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7)]:
  - @softistx/telemetry@0.3.0

## 0.2.2

### Patch Changes

- [#18](https://github.com/softistx/nxgt-telemetry/pull/18) [`ab4c137`](https://github.com/softistx/nxgt-telemetry/commit/ab4c137106fd8dbc87f2c35f074a9584130ba0b2) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Compiled with the strict base config (`noImplicitOverride`, `useDefineForClassFields` and the rest). The emitted declarations are unchanged; the error classes now declare their fields instead of assigning them in the constructor, with identical behaviour.
- Updated dependencies [[`ab4c137`](https://github.com/softistx/nxgt-telemetry/commit/ab4c137106fd8dbc87f2c35f074a9584130ba0b2)]:
  - @nxgt/telemetry@0.2.2

## 0.2.1

### Patch Changes

- [#13](https://github.com/softistx/nxgt-telemetry/pull/13) [`8b741c6`](https://github.com/softistx/nxgt-telemetry/commit/8b741c64d50ce5f9db875f6702482d0d3c15c99f) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Depend on `@nxgt/telemetry@^0.2.1`, the core released beside it. 0.2.0 was
  published asking for `^0.1.0`, which in 0.x excludes 0.2.0, so an install
  resolved the 0.1.0 core underneath it rather than the core it was built and
  tested against. Upgrade to this version; do not use 0.2.0.
- Updated dependencies [[`1c30c8a`](https://github.com/softistx/nxgt-telemetry/commit/1c30c8a84a9aab5945b3e2ba827a51047a33afb6)]:
  - @nxgt/telemetry@0.2.1

## 0.2.0

### Minor Changes

- [#4](https://github.com/softistx/nxgt-telemetry/pull/4) [`7f828e6`](https://github.com/softistx/nxgt-telemetry/commit/7f828e6fa1f4378e472d83b58ef6fc19066a2766) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add `@nxgt/telemetry-otlp`: logs and traces to any OpenTelemetry collector, as
  OTLP/HTTP JSON over `fetch`.
  
  ```ts
  createTelemetry('checkout', {
    exporters: [otlpExporter({ endpoint: 'http://localhost:4318' })],
  }).install();
  ```
  
  There is no OpenTelemetry SDK behind it. OTLP is a wire format, and the whole of
  it a collector needs is two JSON documents over HTTP — which is what gives this
  package one dependency and no transitive tree, and what keeps the context in
  `AsyncLocalStorage` rather than in the Java SDK's thread-local shape.
  
  A mixed batch is **two requests**, sent together: logs failing must not cost the
  traces of the same batch. `408`, `429` and the five `5xx` the specification
  names are retried with a doubling backoff and reported as `OtlpRefusedError`;
  anything else is `OtlpRejectedError` and is **not** retried, because the same
  bytes would get the same answer; no answer at all is `OtlpUnreachableError`. A
  `partialSuccess` reaches `onPartialSuccess` and is not retried either — the
  collector already accepted everything else.
  
  A whole number crosses as an `intValue` only inside the safe range: past it,
  `String` switches to exponential notation and the digits stop being the number
  that was meant, and a collector answers `400` — which is not retried, so one
  attribute would lose the whole document. Past the safe range it is a
  `doubleValue`, which is all the precision the value had anyway.
  
  A failure reports the request URL with its userinfo, query string and fragment
  removed: a vendor's collector URL carries its key in one of those often enough
  that a failure must not be the thing that logs it.
  
  The conversion is exported on its own — `logsRequest`, `tracesRequest`,
  `otlpResource`, `anyValue`, `nanos` — so another transport can reuse it.
  Instants go through `BigInt`: `Date.now() * 1e6` passed
  `Number.MAX_SAFE_INTEGER` in 2001, and the float path answers the same
  timestamp for two signals a microsecond apart.

### Patch Changes

- Updated dependencies [[`ac5e971`](https://github.com/softistx/nxgt-telemetry/commit/ac5e971a90f107259ffef5cd21a2f5e7a1ae6593), [`e1132e5`](https://github.com/softistx/nxgt-telemetry/commit/e1132e5566711fe7637893fac7c382e82dab720a), [`43bcd01`](https://github.com/softistx/nxgt-telemetry/commit/43bcd01665111c1638cc2481d6a34f3075c090f4), [`4fb6bd0`](https://github.com/softistx/nxgt-telemetry/commit/4fb6bd06d848df102cab312241661e4bde6834f8), [`a48048e`](https://github.com/softistx/nxgt-telemetry/commit/a48048ece10a02f3b62042f2640743301cadb415)]:
  - @nxgt/telemetry@0.2.0
