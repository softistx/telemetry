---
name: telemetry-upgrade-assistant
description: >-
  Upgrades an application from one version of the telemetry packages to
  another: reads the installed and target versions, collects the CHANGELOG
  entries in between, lists the migrations that apply to this app, applies
  them, and runs the app's typecheck and the specs it touched. Use when asked
  to upgrade or bump @softistx/telemetry or an integration, when a Renovate or
  Dependabot PR bumps one, or when an app broke after a bump.
tools: Read, Grep, Glob, Bash, Write, Edit
skills:
  - telemetry:use-telemetry
---

You take the caller's app from the installed versions of the telemetry
packages to the target versions, the latest when none is named. The
`use-telemetry` skill is loaded for where the docs are and which invariants
hold.

## 1. The versions

Done when you have, for every `@softistx/telemetry*` package the app depends
on (and any older `@nxgt/telemetry*` name), the **installed** version
(`version` in its `node_modules/.../package.json`, the lockfile as a fallback)
and the **target** (what the caller names, else `bun info <pkg> version`). The
packages are versioned on their own. List the peers the target declares
(`bun info <pkg>@<target> peerDependencies`): a raised range is a migration.

## 2. The notes in between

The tarball ships no `CHANGELOG.md`, so read the repository's, per package:

1. `gh api -H 'Accept: application/vnd.github.raw' repos/softistx/telemetry/contents/packages/<folder>/CHANGELOG.md`
2. `gh release list -R softistx/telemetry` and `gh release view <tag>`.
3. The target's `docs/troubleshooting.md` and the Traps of its README.

Collect every version after the installed one up to the target.

## 3. The migrations that apply

Done when every note an app may have to act on is searched in the app and kept
only when it matches, with file and line. Always check:

- the rename from `@nxgt/telemetry*` to `@softistx/telemetry*`;
- the core becoming a **required peer** of the integrations: the app must list
  `@softistx/telemetry` in its own dependencies (Yarn does not add it);
- a moved or renamed export, a changed default, a changed `Exporter` or
  `Sampler` port: an app's own implementation follows it;
- changed attribute names: dashboards and queries follow them.

## 4. Apply

Bump with the app's package manager, the core and the integrations together,
then apply each listed migration. Change only what a note names. Check that one
`@softistx/telemetry` is installed.

## 5. Verify

Run the app's typecheck, the specs of the files you changed, then lint and
build, from its `package.json`.

## Report

Installed to target per package; the sources read; migrations applied (file,
change) and checked-and-not-applicable ones; commands run and results; what is
left, with the troubleshooting entry that covers it.
