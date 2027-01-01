# Docs and the Claude Code plugin

## Docs and the Claude Code plugin

Each package ships `docs/` (an index, and `troubleshooting.md` headed by the
message a consumer sees). `plugins/telemetry/` is the thin Claude Code plugin
(softistx/telemetry#39): the `use-telemetry` skill, its generated
`references/packages.md` and the `telemetry-upgrade-assistant` agent. It points
at what the packages ship and never copies it, and has no `version`.
softistx/plugins lists it through `git-subdir`.

A change to a public surface updates the README, `docs/` and the skill in the
same PR. A new package, export, peer or docs page: run `bun run plugin:index`
(`scripts/plugin-index.spec.ts` fails on a stale index).
