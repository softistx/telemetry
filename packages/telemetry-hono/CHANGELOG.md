# @nxgt/telemetry-hono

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

- [#35](https://github.com/softistx/nxgt-telemetry/pull/35) [`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The package moved from `@nxgt/telemetry-hono` (npm) to `@softistx/telemetry-hono` on GitHub Packages, private. Nothing in the API changed: replace `@nxgt/telemetry-hono` with `@softistx/telemetry-hono` in your imports and `package.json`, and add the `@softistx` scope to `bunfig.toml` with a token that has `read:packages`. `@nxgt/telemetry-hono` gets no new version.

### Patch Changes

- Updated dependencies [[`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7)]:
  - @softistx/telemetry@0.3.0

## 0.2.1

### Patch Changes

- [#13](https://github.com/softistx/nxgt-telemetry/pull/13) [`1c30c8a`](https://github.com/softistx/nxgt-telemetry/commit/1c30c8a84a9aab5945b3e2ba827a51047a33afb6) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Fix the README's opening example, which dropped the promise `close()` returns
  on `SIGTERM` and so could lose the last batch. It now awaits it.

- [#13](https://github.com/softistx/nxgt-telemetry/pull/13) [`8b741c6`](https://github.com/softistx/nxgt-telemetry/commit/8b741c64d50ce5f9db875f6702482d0d3c15c99f) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Depend on `@nxgt/telemetry@^0.2.1`, the core released beside it. 0.2.0 was
  published asking for `^0.1.0`, which in 0.x excludes 0.2.0, so an install
  resolved the 0.1.0 core underneath it rather than the core it was built and
  tested against. Upgrade to this version; do not use 0.2.0.
- Updated dependencies [[`1c30c8a`](https://github.com/softistx/nxgt-telemetry/commit/1c30c8a84a9aab5945b3e2ba827a51047a33afb6)]:
  - @nxgt/telemetry@0.2.1

## 0.2.0

### Minor Changes

- [#5](https://github.com/softistx/nxgt-telemetry/pull/5) [`4fb6bd0`](https://github.com/softistx/nxgt-telemetry/commit/4fb6bd06d848df102cab312241661e4bde6834f8) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add `@nxgt/telemetry-hono`: one server span per Hono request, around the whole
  handler.
  
  ```ts
  const tracing = telemetry({ service: 'checkout', exporters: [otlpExporter({ endpoint })] });
  app.use('*', tracing);
  ```
  
  It is one middleware around `next()` rather than a pair of before/after hooks,
  which is what puts the whole handler — everything it awaits, and everything it
  throws — inside the span's context: a `log.info()` three calls down carries the
  request's `traceId` without anything having been passed to it.
  
  An inbound `traceparent` continues that trace; an unusable one starts a fresh
  one, because the header came from a stranger. The span is renamed to
  `"<METHOD> <route>"` once the router has matched, so a dashboard gets one row
  per route instead of one per order id, and the path stays as `url.path`. A 4xx
  is `ok` and only a 5xx marks the span. Hono catches a handler's exception and
  leaves it on `c.error`, so the middleware reads it there — otherwise the span
  would carry a status and no `exception.type`.
  
  `traced` is the health-check hook and skips nothing by default.
  `c.get('span')` and `c.get('telemetry')` are typed in a handler that imports
  nothing from this package. A telemetry handed in as `instance` is adopted, not
  closed; one built from `service` is installed and comes back on the middleware
  as `.telemetry`, for the shutdown hook the application owns.
  
  A thrown `HTTPException` is how a Hono application says `401` — it is what
  `basicAuth`, `bearerAuth`, `jwt` and the validators throw — so the reply decides
  the status and the exception only decides what is recorded. A thrown 4xx stays
  `ok`, with its `exception.type`; an abort answered with a 500 stays `cancelled`.
  
  The route is the last matched **handler**, not the last matched route: a
  middleware takes `(c, next)` and a handler takes `(c)`, which is how hono's own
  `matchedRoutes` example tells them apart. Taking the last match would name the
  span after a middleware registered after the routes, and would report a mount's
  catch-all as the route of a 404.
  
  `server.address` is the host **without** the port, and `server.port` carries it
  separately — the OTel convention, and what `@nxgt/telemetry-httpyz` records on
  the other side of the wire, so a server span and the client span that called it
  agree about a name every HTTP dashboard groups by.
  
  `hono` is an optional peer from `^4.8.0`, which is where `hono/route` arrived.
  `matchedRoutes(c)` has been the same one-argument function ever since;
  `routePath(c, -1)` would have been the obvious call and takes a second argument
  only from hono 4.10, so on 4.8 and 4.9 the `-1` is silently ignored.

### Patch Changes

- Updated dependencies [[`ac5e971`](https://github.com/softistx/nxgt-telemetry/commit/ac5e971a90f107259ffef5cd21a2f5e7a1ae6593), [`e1132e5`](https://github.com/softistx/nxgt-telemetry/commit/e1132e5566711fe7637893fac7c382e82dab720a), [`43bcd01`](https://github.com/softistx/nxgt-telemetry/commit/43bcd01665111c1638cc2481d6a34f3075c090f4), [`4fb6bd0`](https://github.com/softistx/nxgt-telemetry/commit/4fb6bd06d848df102cab312241661e4bde6834f8), [`a48048e`](https://github.com/softistx/nxgt-telemetry/commit/a48048ece10a02f3b62042f2640743301cadb415)]:
  - @nxgt/telemetry@0.2.0
