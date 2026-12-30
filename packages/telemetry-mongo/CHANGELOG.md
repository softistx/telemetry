# @nxgt/telemetry-mongo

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

- [#87](https://github.com/softistx/telemetry/pull/87) [`a408422`](https://github.com/softistx/telemetry/commit/a408422cfc3f0eaa834f4d4f20b871727f8c78e0) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The `mongodb` peer now accepts driver 8 (`>=7.0.0 <9`). `instrumentMongo` and
  `mongoExporter` need no change: driver 8 emits the same command monitoring
  events. Driver 8 itself asks for Node.js 22.24 or newer.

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

- [#35](https://github.com/softistx/nxgt-telemetry/pull/35) [`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7) Thanks [@SteveGT96](https://github.com/SteveGT96)! - The package moved from `@nxgt/telemetry-mongo` (npm) to `@softistx/telemetry-mongo` on GitHub Packages, private. Nothing in the API changed: replace `@nxgt/telemetry-mongo` with `@softistx/telemetry-mongo` in your imports and `package.json`, and add the `@softistx` scope to `bunfig.toml` with a token that has `read:packages`. `@nxgt/telemetry-mongo` gets no new version.

### Patch Changes

- Updated dependencies [[`99c22ab`](https://github.com/softistx/nxgt-telemetry/commit/99c22abcb39d9cafe124b3da152e722a5af0acb7)]:
  - @softistx/telemetry@0.3.0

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

- [#7](https://github.com/softistx/nxgt-telemetry/pull/7) [`aedfac0`](https://github.com/softistx/nxgt-telemetry/commit/aedfac0bf171d69756d995534e61068ba5417a51) Thanks [@SteveGT96](https://github.com/SteveGT96)! - Add `@nxgt/telemetry-mongo`: MongoDB in both directions — an exporter that
  stores signals in a collection, and client spans for every command the driver
  sends.
  
  ```ts
  createTelemetry('checkout', { exporters: [mongoExporter({ db })] }).install();
  
  const client = new MongoClient(uri, { monitorCommands: true });
  const stop = instrumentMongo(client);
  ```
  
  **The exporter** writes one document per signal, and the documents *are* the
  signals — `db.telemetry.find({ traceId })` is the whole query language. Four
  things change on the way in and nothing else: every instant becomes a BSON
  `Date`; the resource is stamped on each document, attributes included, because a
  collection here is shared by every service that writes to it, which is the
  opposite of a log file; `traceId` and `spanId` are lifted to the top level, out
  of `span` on a log and `context` on a span, so that query is one field and one
  index rather than an `$or` over two paths; and `at` exists on both kinds so one
  index covers logs and spans alike.
  
  A dotted attribute name is stored as a key, not a path, so reaching
  `db.system.name` inside `attributes` needs `$getField` — the fields worth
  querying (`traceId`, `at`, `service`, `status`) are top-level for that reason.
  
  A connection that fails is not cached — Mongo is routinely not up yet when a
  process boots, and a rejected promise kept in that slot would make every later
  batch replay the same failure for the life of the process.
  
  Retention is a TTL index, 30 days by default, created on the first batch and
  **recreated when the value changes** — Mongo answers `IndexOptionsConflict`
  rather than adopting a new `expireAfterSeconds`. `retention: false` keeps
  everything and removes an index an earlier configuration left behind. A `db` you
  pass is never closed; the `uri` form opens its own pool so a burst of telemetry
  cannot starve your application's queries.
  
  **The instrumentation** listens to the driver's public command monitoring, so
  nothing is patched — which is what makes it work under Bun, where
  `require-in-the-middle` does not. `monitorCommands: true` is required and cannot
  be turned on from here; without it the driver emits nothing and this is silently
  inert. Mongoose reaches its client through `mongoose.connection.getClient()`.
  
  Spans carry `db.system.name`, `db.namespace`, `db.collection.name`,
  `db.operation.name`, `server.address` and `server.port`, and are named
  `"<command> <collection>"`. Nothing else from the command document is read: a
  command document holds the query, and a query holds the data. The driver's own
  commands — handshake, heartbeat, authentication, session cleanup — are skipped
  by default, the one place in this library where anything is.
  
  Sampling is read from the parent and never taken again per command, so an
  unsampled trace stays unsampled all the way down and an unsampled service pays
  nothing for the instrumentation. A command that neither succeeds nor fails is
  forgotten once `MAX_IN_FLIGHT` others are in flight, because a connection
  dropped between the two events would otherwise be remembered for ever.
  
  `mongodb` is an **optional** peer and is imported lazily, so the package
  installs in an application that has no driver at all.

### Patch Changes

- Updated dependencies [[`ac5e971`](https://github.com/softistx/nxgt-telemetry/commit/ac5e971a90f107259ffef5cd21a2f5e7a1ae6593), [`e1132e5`](https://github.com/softistx/nxgt-telemetry/commit/e1132e5566711fe7637893fac7c382e82dab720a), [`43bcd01`](https://github.com/softistx/nxgt-telemetry/commit/43bcd01665111c1638cc2481d6a34f3075c090f4), [`4fb6bd0`](https://github.com/softistx/nxgt-telemetry/commit/4fb6bd06d848df102cab312241661e4bde6834f8), [`a48048e`](https://github.com/softistx/nxgt-telemetry/commit/a48048ece10a02f3b62042f2640743301cadb415)]:
  - @nxgt/telemetry@0.2.0
