# @nxgt/telemetry-logging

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

## 0.3.5

### Patch Changes

- [#79](https://github.com/softistx/telemetry/pull/79) [`e372f07`](https://github.com/softistx/telemetry/commit/e372f078f9c4c568dbcb9fde88cae386b201ceda) Thanks [@SteveGT96](https://github.com/SteveGT96)! - publish publicly on npmjs
- Updated dependencies [[`e372f07`](https://github.com/softistx/telemetry/commit/e372f078f9c4c568dbcb9fde88cae386b201ceda)]:
  - @softistx/telemetry@0.5.1

## 0.3.4

### Patch Changes

- Updated dependencies [[`cf70d7b`](https://github.com/softistx/nxgt-telemetry/commit/cf70d7b3578cef2c982bdd02c30cd15afc7473a6)]:
  - @softistx/telemetry@0.5.0

## 0.3.3

### Patch Changes

- [#56](https://github.com/softistx/nxgt-telemetry/pull/56) [`187788f`](https://github.com/softistx/nxgt-telemetry/commit/187788f22c8bbc7a1420eb5b3446552ef18b4d27) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Published publicly on npmjs. These four packages were private on npm.softistx.com; they are now public on npmjs and install with a plain `bun add`. `@softistx/httpyz` is not on npmjs yet (softistx/nxgt-http#196): an app keeps its current `@softistx` scope route (npm.softistx.com proxies npmjs) until the switch for every app is announced.

## 0.3.2

### Patch Changes

- [#54](https://github.com/softistx/nxgt-telemetry/pull/54) [`51f516e`](https://github.com/softistx/nxgt-telemetry/commit/51f516e3a7e2137724adf3484e576315dd299e66) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The `typescript` peer is now optional and accepts TypeScript 7 (`^6.0.3 || ^7.0.0`), so a JavaScript-only consumer is no longer asked to install it.
- Updated dependencies [[`51f516e`](https://github.com/softistx/nxgt-telemetry/commit/51f516e3a7e2137724adf3484e576315dd299e66)]:
  - @softistx/telemetry@0.4.2

## 0.3.1

### Patch Changes

- [#41](https://github.com/softistx/nxgt-telemetry/pull/41) [`2c2933c`](https://github.com/softistx/nxgt-telemetry/commit/2c2933cf15dfea460657cf9e6357d834083e5a04) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Published to the self-hosted registry npm.softistx.com (the `publishConfig` registry), and to GitHub Packages as well for 30 days. (`@softistx/telemetry` and `@softistx/telemetry-otlp` are public on npmjs instead: see npm-public.)
  
  Installing now needs `NPM_REGISTRY_TOKEN` and the `@softistx` scope mapped to `https://npm.softistx.com/` in `bunfig.toml`.
- Updated dependencies [[`620e8b6`](https://github.com/softistx/nxgt-telemetry/commit/620e8b6e7514a0e8bcb5111da190ba3e1933bbaf), [`a149ee6`](https://github.com/softistx/nxgt-telemetry/commit/a149ee6f0f991776f4ed7478213a16f25181501a)]:
  - @softistx/telemetry@0.4.0

## 0.3.0

### Minor Changes

- [#35](https://github.com/softistx/nxgt-telemetry/pull/35) [`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The package moved from `@nxgt/telemetry-logging` (npm) to `@softistx/telemetry-logging` on GitHub Packages, private. Nothing in the API changed: replace `@nxgt/telemetry-logging` with `@softistx/telemetry-logging` in your imports and `package.json`, and add the `@softistx` scope to `bunfig.toml` with a token that has `read:packages`. `@nxgt/telemetry-logging` gets no new version.

### Patch Changes

- Updated dependencies [[`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7)]:
  - @softistx/telemetry@0.3.0

## 0.2.2

### Patch Changes

- [#18](https://github.com/softistx/nxgt-telemetry/pull/18) [`ab4c137`](https://github.com/softistx/nxgt-telemetry/commit/ab4c137106fd8dbc87f2c35f074a9584130ba0b2) Thanks [@SteveGT96](https://github.com/SteveGT96)! - `TelemetryTransport.level` is now declared `readonly level?: string` rather than `readonly level: string | undefined`, so the class is assignable to winston's `TransportStream` for a consumer compiled with `exactOptionalPropertyTypes`. Reading it is unchanged. The package is now compiled with the strict base config (`exactOptionalPropertyTypes`, `useDefineForClassFields` and the rest); class fields are emitted as declarations, with identical behaviour.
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

- [#8](https://github.com/softistx/nxgt-telemetry/pull/8) [`5038c20`](https://github.com/softistx/nxgt-telemetry/commit/5038c204c2b1f3a5082865faf56feff6cfac6e39) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add `@nxgt/telemetry-logging`: the winston bridge, in both directions.
  
  ```ts
  // trace ids on the lines you already write
  winston.createLogger({
    format: winston.format.combine(telemetryFormat(), winston.format.json()),
  });
  
  // those lines into the pipeline
  logger.add(telemetryTransport({ source: 'CheckoutService' }));
  
  // or the pipeline into a winston already in place
  createTelemetry('checkout', { exporters: [winstonExporter({ logger })] }).install();
  ```
  
  Most applications already log. `telemetryFormat()` is the half that costs
  nothing to adopt: every existing line gains `traceId`, `spanId` and the
  attributes in scope, which is all it takes for a log search and a trace view to
  answer each other. It goes **before** the format that renders the line, adds
  nothing at all outside a span rather than a null, and never replaces a field the
  call site set.
  
  `telemetryTransport()` sends winston's lines wherever the telemetry's exporters
  go, with no call site changed. `winstonExporter()` goes the other way, for an
  application whose log shipping is already solved. Spans are off by default —
  a span is a duration and a set of attributes, and turning every one into a line
  is how a cheap trace becomes an expensive log bill — and a failed span is
  written at `error` whatever `spanSeverity` says.
  
  **Both halves on the same logger is a loop**, and a loop here does not crash: it
  spins. `winstonExporter` refuses that wiring at construction when it can see it,
  and every line this library writes into winston carries a mark the transport
  drops — which catches the shapes construction cannot see, such as two loggers
  pointing at each other.
  
  `winston` is an **optional** peer and nothing here imports it: the format is a
  plain object with `transform`, and the transport extends `node:stream`'s
  `Writable`, which is what `winston-transport` itself does. The package has no
  runtime dependency and installs in a workspace with no winston at all. It also
  means the transport does its own level filtering, the way `winston-transport`
  does — on `Symbol.for('level')` and the logger's level table, learned from
  Node's `pipe` event — because winston pipes every line to every transport and
  expects each to filter. A spec runs both on the same logger and asserts they
  keep the same lines. The one deliberate difference: a line at a level the
  logger's table does not know is kept here and dropped there, for the same reason
  an unknown level maps to `info` rather than `debug`.
  
  A winston line clears the telemetry's `minimum` as well as winston's own level,
  an `Error` on the line becomes the record's `ErrorInfo` — so it reaches OTLP as
  `exception.type` rather than as text on an attribute — and the attributes in
  scope come along under whatever the line already carried, which is the
  inheritance rule the rest of the library follows. A line from winston's
  `exceptionHandlers` is skipped unless `handleExceptions` asks for it, because
  opting in makes winston wait on this transport before the process exits.
  
  `@nxgt/shared-logging` needs nothing extra: its `Logger` is winston's own.

### Patch Changes

- Updated dependencies [[`ac5e971`](https://github.com/softistx/nxgt-telemetry/commit/ac5e971a90f107259ffef5cd21a2f5e7a1ae6593), [`e1132e5`](https://github.com/softistx/nxgt-telemetry/commit/e1132e5566711fe7637893fac7c382e82dab720a), [`43bcd01`](https://github.com/softistx/nxgt-telemetry/commit/43bcd01665111c1638cc2481d6a34f3075c090f4), [`4fb6bd0`](https://github.com/softistx/nxgt-telemetry/commit/4fb6bd06d848df102cab312241661e4bde6834f8), [`a48048e`](https://github.com/softistx/nxgt-telemetry/commit/a48048ece10a02f3b62042f2640743301cadb415)]:
  - @nxgt/telemetry@0.2.0
