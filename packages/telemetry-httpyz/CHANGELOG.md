# @nxgt/telemetry-httpyz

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

## 0.3.6

### Patch Changes

- [#79](https://github.com/softistx/telemetry/pull/79) [`e372f07`](https://github.com/softistx/telemetry/commit/e372f078f9c4c568dbcb9fde88cae386b201ceda) Thanks [@SteveGT96](https://github.com/SteveGT96)! - publish publicly on npmjs
- Updated dependencies [[`e372f07`](https://github.com/softistx/telemetry/commit/e372f078f9c4c568dbcb9fde88cae386b201ceda)]:
  - @softistx/telemetry@0.5.1

## 0.3.5

### Patch Changes

- Updated dependencies [[`cf70d7b`](https://github.com/softistx/nxgt-telemetry/commit/cf70d7b3578cef2c982bdd02c30cd15afc7473a6)]:
  - @softistx/telemetry@0.5.0

## 0.3.4

### Patch Changes

- [#60](https://github.com/softistx/nxgt-telemetry/pull/60) [`801c64d`](https://github.com/softistx/nxgt-telemetry/commit/801c64d734c77c87a3a4b2bff347c6b0bf6cb125) Thanks [@SteveGT96](https://github.com/SteveGT96)! - `@softistx/httpyz` is now public on npmjs: install it with a plain `bun add`. The `@softistx` scope route to npm.softistx.com is no longer needed. No API or peer-range change.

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

- [#35](https://github.com/softistx/nxgt-telemetry/pull/35) [`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The package moved from `@nxgt/telemetry-httpyz` (npm) to `@softistx/telemetry-httpyz` on GitHub Packages, private. Nothing in the API changed: replace `@nxgt/telemetry-httpyz` with `@softistx/telemetry-httpyz` in your imports and `package.json`, and add the `@softistx` scope to `bunfig.toml` with a token that has `read:packages`. `@nxgt/telemetry-httpyz` gets no new version. The optional peer \`@nxgt/httpyz\` is now \`@softistx/httpyz\` (\`>=0.6.0 <0.7.0\`).

### Patch Changes

- Updated dependencies [[`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7)]:
  - @softistx/telemetry@0.3.0

## 0.2.2

### Patch Changes

- [#31](https://github.com/softistx/nxgt-telemetry/pull/31) [`3266655`](https://github.com/softistx/nxgt-telemetry/commit/3266655edc4617eb17fc5f20a4f3ba9788308dce) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Admit `@nxgt/httpyz` 0.4 and 0.5 as the peer: the range is `>=0.3.0 <0.6.0` where it was `^0.3.0`, which a project on 0.4 or 0.5 met as an incorrect-peer warning. The middleware is unchanged and is tested against 0.5.0.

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

- [#6](https://github.com/softistx/nxgt-telemetry/pull/6) [`d15ec3d`](https://github.com/softistx/nxgt-telemetry/commit/d15ec3df07a59f30dd9840d3ec7e6ac4e960dbf6) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add `@nxgt/telemetry-httpyz`: one client span per `@nxgt/httpyz` request, with
  the current `traceparent` on the way out.
  
  ```ts
  const api = createHttpClient({ baseUrl, use: [tracing()] });
  ```
  
  Inside a server span this is the half that makes a trace a trace: the outgoing
  request carries the header that lets the service on the other end continue it,
  taken from whatever span is open **now** rather than from anything passed to the
  call site. Outside any span the call still goes out and nothing is emitted.
  
  **A client span fails at `400`, not at `500`.** A `404` answered by a server is
  that server working, and `@nxgt/telemetry-hono` records it as `ok`; the same
  `404` received by a caller is a call that did not do what it was for. Both
  readings are correct, and each belongs to the span on its own side of the wire.
  A timeout is `cancelled` either way.
  
  The span is named for the `operationId` when the call has one and
  `"<METHOD> <path>"` otherwise — the template the caller wrote, which httpyz
  hands over already, so there is no cardinality problem to solve. `url.full` has
  its userinfo removed, and a `url` hook replaces it for a query string that
  carries a key.
  
  Per *request*, not per call: `retry` and `auth` sit outside the middlewares in
  httpyz, so a retried call and one replayed after a token refresh each open a
  fresh span — three attempts are three spans under one parent, which is what a
  trace should show. A failure raised *after* the reply arrives — a
  `ValidationError`, an `UndeclaredStatusError` — happens outside the middleware
  chain and is not on the span.
  
  `url.template` carries the path template, which is the OTel convention for
  grouping calls that differ only by their parameters. `http.operation` carries an
  OpenAPI `operationId`; there is no convention for that one, so it is an
  **addition to the vocabulary** this estate shares with `stx-telemetry`, and its
  ktor module should use the same name.
  
  With no telemetry anywhere, **no header is sent**: a detached scope's
  `traceparent()` is all zeros, which W3C calls invalid, and sending it is worse
  than sending nothing. Only the types of `@nxgt/httpyz` are used, so this package
  has no runtime dependency on the client at all.

### Patch Changes

- Updated dependencies [[`ac5e971`](https://github.com/softistx/nxgt-telemetry/commit/ac5e971a90f107259ffef5cd21a2f5e7a1ae6593), [`e1132e5`](https://github.com/softistx/nxgt-telemetry/commit/e1132e5566711fe7637893fac7c382e82dab720a), [`43bcd01`](https://github.com/softistx/nxgt-telemetry/commit/43bcd01665111c1638cc2481d6a34f3075c090f4), [`4fb6bd0`](https://github.com/softistx/nxgt-telemetry/commit/4fb6bd06d848df102cab312241661e4bde6834f8), [`a48048e`](https://github.com/softistx/nxgt-telemetry/commit/a48048ece10a02f3b62042f2640743301cadb415)]:
  - @nxgt/telemetry@0.2.0
