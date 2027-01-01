# The build

## The build

Every package is built by the root `build.ts`, as `bun run ../../build.ts`:

- **JavaScript**, from `Bun.build` with `packages: 'external'` and
  `splitting: true`. A library never bundles its dependencies, and splitting puts
  what two entry points share in a chunk both import — without it a subpath
  would carry its own copy of an error class, which an `instanceof` against the
  one from the root export rejects.
- **Declarations**, from the same build (`dts: true`, Bun 1.5 or later): one
  `.d.ts` per source file the entry points reach, so no spec and no test, its
  relative imports ending in `.js` so that `nodenext` resolves them. No
  declaration map. The `.aot.ts` files Bun writes beside them are removed, and
  `tarball.ts` refuses a tarball holding one. A hand-written `.d.ts` under
  `src/` is copied, its relative imports spelled with their extension.

Entry points are declared under `nxgt.entrypoints`, and each one needs a matching
key in `exports`.

- **`export * from '<external package>'` only in an entry point.** Below one,
  Bun emits a re-export of an undeclared variable, and the built file throws at
  import while `bun run build` exits 0.
- **A build that exits 0 is not evidence the artifact loads.**
  `bun run verify:artifacts` runs the stages of `scripts/artifacts/` in order and
  stops at the first that fails; `scripts/verify-artifacts.ts` only sequences
  them. Each module has one responsibility, with a spec beside each pure one:
  - `stale.ts`: refuses to verify a `dist/` older than its `src/`, or an unbuilt
    package (`<package>: no dist/`), since `dist/` is gitignored.
  - `install.ts` packs every package and installs the tarballs as a consumer
    does, with `overrides` so each sibling resolves to its tarball.
  - `siblings.ts` checks each packed sibling range against the `workspace:` spec
    in the source `package.json` (exact, not `satisfies`).
  - `tarball.ts` and `manifest.ts` reject what would break an install or a
    publish: a `link:`, `file:` or `workspace:` in a field a consumer resolves, a **required**
    peer on no registry, an exact pin on a sibling, a package that
    lists itself, a package that is not MIT or ships no `LICENSE`, a `files`
    entry the tarball does not hold, **test code shipped** (a `__snapshots__/`
    folder, or a `.spec.*`, `.test.*` or `.fixtures.*` file; a `test/` folder is
    not matched),
    and a package whose `publishConfig` is not exactly
    `{ registry: "https://registry.npmjs.org", access: "public" }`
    (`scripts/publish.ts` runs `bun publish`, which never reads the changeset
    config's `access`).
  - `load.ts` imports every subpath in `exports` and runs every declared bin
    with `--help`.
  - `classes.ts` fails a class defined in two chunks of one package, which an
    `instanceof` across subpaths would reject.
  - `imports.ts`, served by `declarations.ts`, reads every built import (`.js`
    through Bun's scanner, `.d.ts` through `declarations.ts`) and fails one that
    names a package the manifest does not declare. The install holds every
    sibling side by side, so an undeclared sibling loads there and fails for a
    consumer who installs one package alone.
  - `types.ts`, served by `resolve-types.ts`, reads each `.d.ts` import's types. every package a built declaration file names must resolve types for a consumer, either its own or an `@types` package (`@scope/x` → `@types/scope__x`) in `dependencies`, `peerDependencies` or `optionalDependencies`, found in the install by Node's lookup (`<package>: dist/<file> imports "<specifier>", which ships no types, and @types/<name> is not declared`). Its own types are read for the import's subpath, close to how tsc under `bundler`, Bun's resolution, reads them, not by tsc itself: with `exports`, only that subpath's entry counts (the exact key, then the longest `*` pattern, the longer key at a tie), and in it only the conditions tsc matches there (`import`, `types`, `types@…` and `default`, in order, stopping at a `null`), never `node`, which only `node16` adds, nor `require` or `browser`. A target passes as a declaration file or TypeScript source that is there, or with a declaration file beside it (`.d.mts` beside `.mjs`). yargs 18 types `./browser` alone, so `yargs` itself fails. Without `exports`, `types`, `typings`, `main` or an `index.d.ts`, an extensionless path read as `<path>.d.ts` or `<path>/index.d.ts`; a `typesVersions` there counts as typed unresolved, since its ranges match the consumer's TypeScript. An `@types` left in `devDependencies` passes everything else, since the workspace installs it, and gives a consumer TS7016, or a silent `any` under `skipLibCheck`: nxgt-core's `@nxgt/shared` shipped that with `nodemailer` (softistx/nxgt-core#194). The runtime's own (`bun`, `bun:*`, Node's built-ins, `/// <reference types="node" />`) is exempt: every package here targets Bun and lists `@types/bun` as a devDependency only, as in all five repositories, so the consumer's own `@types/bun` or `@types/node` supplies them, and an `@types/node` dependency would pin one on every consumer. A package the install does not hold (an optional peer on no registry) is printed as `skip`, not failed. Like `imports.ts`, it reads `.d.ts` files only, not a `.d.mts` or `.d.cts` a build emits.
  - `emit.ts` emits the declarations of each package's `test/declarations/*.ts`
    against the install, under a consumer's settings, twice: with `bundler`
    resolution and with `nodenext`. It catches TS2883 (a type a `.d.ts` must
    name and the entry does not export) and, under `nodenext` only, TS2305 (a
    declaration import Node cannot resolve). Every package holds one fixture;
    a builder whose type an app exports gets a case there.

  `registry.ts` asks npm whether a peer exists (a required peer must be on npmjs). `changeset:publish` runs all of
  it, so a release cannot skip it. On the first run here every stage passed with
  no package change: the checks found no real problem.
- **`bun pm pack` resolves `workspace:^` from `bun.lock`, not from the
  sibling's `package.json`.** After `changeset version` bumps the manifests, the
  lockfile still names the old versions until `bun install` runs — and
  `bun install --frozen-lockfile` does not notice. That is how the five
  integrations' 0.2.0 shipped asking for `@softistx/telemetry@^0.1.0`, which in 0.x
  excludes 0.2.0. `changeset:version` now runs `bun install` after versioning,
  so the Version PR carries the refreshed lockfile, and `verify:artifacts` requires
  an exact sibling range, as in nxgt-data: each packed sibling range must be exactly what its `workspace:` spec produces beside the sibling's version in the workspace (`workspace:^` → `^<version>`, `workspace:~` → `~<version>`, `workspace:*` → `<version>`), and a `workspace:` left in a packed field is refused. `siblings.ts` reads each source `package.json` for the spec. It is exact rather than `Bun.semver.satisfies`: a lock stale within one minor packs `^0.19.0` beside 0.19.1, which satisfies it and lets a consumer keep 0.19.0, and `satisfies` answers `true` for `garbage!!`, `latest` and `''`. A sibling written as a plain range still has to let in the version beside it. The `overrides` resolve siblings to their tarballs, which is why the install alone could not see a stale one. `siblings.ts` and `siblings.spec.ts` are byte copies of nxgt-data's (softistx/nxgt-data#193, #194).
- **Build before typecheck and tests.** Every package's `exports` points at
  `./dist/*`, so on a clean checkout an integration resolves the core to nothing
  and typecheck reports a wall of phantom TS2307. CI builds first.
- **The nightly "Newest peers" job tests the other end of every peer range.**
  Pull requests run one light job (`ci.yml`: Biome, build, typecheck, tests,
  `verify:artifacts`, changeset check; the six packages are a star around the
  core and the suite takes seconds, so nothing is selected by what changed).
  `nightly.yml` (07:23 UTC on develop, plus `workflow_dispatch`) runs `Full`
  (the same steps; it saves the Bun and mongod caches, which warms develop's
  caches for pull requests, as no push run on develop exists), `Newest peers`
  (restores caches, never saves) and an `Alert` job that opens or closes one
  "Nightly run failed" issue. The pull request job runs the
  lockfile: the version each peer resolved to at the last install.
  `scripts/newest-peers.ts`, a byte copy of nxgt-data's (softistx/nxgt-data,
  after alxia's), rewrites every manifest that installs a peer to the newest
  end of its range (`hono` `^4.8.0`, `mongodb` `>=7.0.0 <9`, `winston`,
  `@softistx/httpyz`, `typescript` `^7.0.0`), and the job then deletes `bun.lock`,
  installs, builds, typechecks, tests (the mongod cache included) and verifies
  the artifacts. It is green today against hono 4.13.13 and mongodb 8.0.0. An
  upstream release can turn it red with no change here, which is its job: read
  the failing step and, if a peer range no longer holds, narrow it or fix the
  code as a package change with a changeset. It is not a required check. The
  script fails when a peer is installed by nobody, or when two packages'
  ranges disagree. Run it on a throwaway checkout, never commit what it
  writes.
- **An inferred return type whose type lives in a nested `node_modules` path
  cannot be named** in the emitted `.d.ts` (TS2883). Annotate it explicitly,
  through a type the consumer can resolve.
