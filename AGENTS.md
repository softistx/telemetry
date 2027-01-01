# AGENTS.md

Instructions for any coding agent working in `telemetry`.

## What this repository is

The `@softistx/*` packages for observability, all public on npmjs (registry.npmjs.org only, through `publish.yml`; owner, 2026-11-19: npm.softistx.com, GitHub Packages and dual publishing are dropped; `@softistx/telemetry` and `-otlp` were `@nxgt/*` on npm until 2026-11-05):

| package | what it is |
| --- | --- |
| `@softistx/telemetry` | the core. `createTelemetry(service, options)`, `span`, `continuing`, `createLogger`, `event`, `Sampler`, `Exporter`, and the pipeline behind them. W3C `traceparent` in and out. **No runtime dependency at all** |
| `@softistx/telemetry-otlp` | `otlpExporter`: OTLP/HTTP, JSON, over `fetch`, with retry, gzip and partial-success handling |
| `@softistx/telemetry-hono` | `telemetry()`: a Hono middleware that wraps the handler in one server span |
| `@softistx/telemetry-httpyz` | a `@softistx/httpyz` middleware: one client span per call, `traceparent` injected |
| `@softistx/telemetry-mongo` | `mongoExporter` (signals behind a TTL index) and `instrumentMongo` (spans from the driver's command monitoring) |
| `@softistx/telemetry-logging` | the winston bridge, both directions, never both at once. Nothing imports winston: the format is an object with `transform`, the transport is a `node:stream` `Writable` |

It was started on 2026-09-15, on the tooling of `softistx/nxgt-data`, which took
it from `softistx/nxgt-http`: the same build, artifact check, publish script, CI
and conventions. When one of them changes there for a reason that applies here,
change it here too.

**It is the TypeScript counterpart of `stx-telemetry`**, the Kotlin library in
`softistx/nxgt-krepo` (`libs/observability/stx-telemetry`, with its `-otlp`,
`-ktor`, `-mongo`, `-slf4j` and `-spring` modules). The vocabulary is
deliberately the same on both estates: the same four severities, the same span
kinds and statuses, the same `traceparent` rules, the same sampling rule, the
same semantic attribute names, the same OTLP mapping. **When you change one of
those here, the two have diverged** — say so in the changeset, and open the
matching change there. What is *not* shared is anything that follows from the
runtime; the table in `docs/agents/kotlin-and-vocabulary.md` says what and why.

## You touch X, read

| You touch | Read |
| --- | --- |
| the span context, OTLP, signal writing, sampling or `close()` (the five decisions) | `docs/agents/five-decisions.md` |
| a package's `dependencies`, peers or imports, or a new package | `docs/agents/layering.md` |
| a severity, span kind, `traceparent`, attribute name, default, or anything `stx-telemetry` also has | `docs/agents/kotlin-and-vocabulary.md` |
| `build.ts`, an entry point or `exports`, `scripts/artifacts/`, a peer range or the nightly workflow | `docs/agents/build.md` |
| a spec or a type test | `docs/agents/tests.md` |
| a changeset, a publish, a manifest field or a release workflow | `docs/agents/releasing.md` |
| a public surface, a package's `docs/` or `plugins/telemetry/` | `docs/agents/docs-and-plugin.md` |
| a file kept in two places, `LICENSE` or anything copied from `nxgt-data` | `docs/agents/duplication.md` |
| what is finished, or the spec counts | `docs/agents/known-state.md` |

## Every task

- The five decisions: the current span lives in `AsyncLocalStorage`; there is no OpenTelemetry SDK; writing a signal never waits and never fails; sampling is decided once, by the root; `close()` is asynchronous.
- The core has no dependency and is a peer of each integration; one integration never imports another.
- `bun run build` first, then `bun run typecheck`, `bun run test`, `bun run verify:artifacts`.
- A change under `packages/` needs a changeset; publishing runs in `publish.yml`, never locally.

## Conventions

- Biome, with tabs and single quotes. Run `./node_modules/.bin/biome check
  --write` before committing, and `biome ci` must pass.
- Commit messages and PR titles follow the global Conventional Commits rule
  ("Commits" in `~/.claude/CLAUDE.md`).
- Git: the default branch is `develop`. Work on a feature branch and open a
  pull request into `develop`.
- A repository script is a TypeScript file run by Bun, with Bun Shell, not a
  `.sh`.
- **Imports carry no extension**: `from './pipeline'`, not `'./pipeline.js'`.
- **Files are organised in folders by role**, never flat under `src/`:
  `model/`, `attributes/`, `trace/`, `context/`, `telemetry/`, `span/`,
  `logger/`, `export/`. Only `src/index.ts` and declared entry points sit at the
  top.
- **A long file of declarations is fine; a long function is not.** A function
  past **80 lines** is the signal; keep a source file under **250**.
- **A package's `README.md` is its page on npmjs.** It is read by someone who
  has never seen this repository: organise it by section, with a copy-paste
  example each, an **API** section and a **Traps** section, and never name a
  private application or a private monorepo.

