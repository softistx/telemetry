# Releasing

## Releasing

Changesets, with independent versions. `bun changeset` describes a change.
Merging to `develop` opens a "Version packages" PR (`release.yml`, which only
opens it and publishes nothing). Merging that PR and tagging publishes to npmjs.

- **A change under `packages/` needs a changeset.** CI runs `changeset:status`,
  except on `changeset-release/develop`.
- **`bun publish`, not `changeset publish`.** `scripts/publish.ts` publishes in
  dependency order and skips versions already on npm, reading an E409
  "previously staged" or a 403 "previously published" as published. It makes no tag: the release owner tags
  from `develop` (`bunx changeset tag && git push --follow-tags`) before the
  publish run.
- **A transient npmjs failure is retried**: "Failed to save packument", a 5xx
  or 429 status, or a dropped or refused connection (Node and Bun error names)
  gets 3 attempts in all (waits of 10 s and 30 s, `scripts/publish/retry.ts`,
  mirrored from softistx/nxgt-data#461 and softistx/nxgt-janus#1032). Before
  each retry the registry is asked again (once more after the last attempt), so
  a publish that landed counts as published. A 401, 403, 404 or 409 is never
  retried, whatever digits a version or a file count adds; the "already there"
  detection (E409 or 403) stays `isAlreadyPublishedError` in `registries.ts`.
- **Every package publishes to npmjs only, from `publish.yml` only** (org secret
  `NPM_TOKEN`; no `environment`, no local publish, no other registry): on a tag
  (`v*`, `**@*`), a published release or `workflow_dispatch`, it runs
  `bun run changeset:publish` (build, `verify:artifacts`, `scripts/publish.ts`),
  which publishes each package with a throwaway bunfig that holds the token. A
  401 or 403 is an error, a 404 means "not published". After the Version PR
  merges, tag from an up-to-date `develop`
  (`bunx changeset tag && git push --follow-tags`), then check each version
  (`npm view @softistx/<pkg>@<v>`).
- **Install configuration lives in `bunfig.toml`, never in `.npmrc`**, and this
  repository commits neither: every `@softistx` package, `@softistx/httpyz`
  included, is public on npmjs and installs with a plain `bun add`.
- **A broken published version is not unpublished**; publish a fixed one.
  There is no `Deprecate` workflow any more. The old `@nxgt/telemetry*` names
  on npm were deprecated by the owner when the packages moved.
- **The release PR needs the repository's switch.** Settings → Actions →
  General → Workflow permissions: *Read and write*, plus *Allow GitHub Actions
  to create and approve pull requests*. The organisation setting does not
  propagate. To check it:
  `gh api /repos/softistx/telemetry/actions/permissions/workflow`.
- **The core is never a `dependencies` entry of an integration**: a required
  peer with an open 0.x range, plus a `workspace:^` devDependency (see
  "Layering"). Two copies of the core mean two `AsyncLocalStorage` instances, so
  the second one's spans have no parent.
- **`typescript` is an optional peer, `^6.0.3 || ^7.0.0`, in every package**, as in nxgt-data (nxgt-core and nxgt-http follow);
  do not change it in one package alone.
- **Every package is public on npmjs** (`publishConfig` `{ registry: "https://registry.npmjs.org", access: "public" }`, checked by `verify:artifacts`). Never `private: true`, which would stop it publishing.
- **Every package is MIT**, with `LICENSE` in its `files` and a copy of the root
  `LICENSE` in its directory. A new package copies it.
