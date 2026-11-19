#!/usr/bin/env bun
/**
 * Publishes every package whose current version is not on the registry yet,
 * in dependency order, with `bun publish`.
 *
 * This exists instead of `changeset publish` because Changesets shells out to
 * `npm publish`, and Bun is the package manager for this repository: the
 * lockfile is `bun.lock`, `bun pm pack` is what rewrites `workspace:*` into a
 * real version, and `verify:artifacts` reproduces a Bun install specifically.
 * Publishing with a different package manager than the one everything else is
 * verified against is how you ship an artifact nobody tested.
 *
 * `changeset version` still does the versioning and the changelogs — it is
 * pure bookkeeping and touches no registry. Only the publish step is ours.
 *
 * Output format: every published package prints `New tag: <name>@<version>`
 * (what `changesets/action@v1` parsed) and, when `$CHANGESETS_OUTPUT` is set,
 * appends one NDJSON `git-tag` event for `@v2`. Do not drop either without
 * checking the action version in `.github/workflows/release.yml`. The action
 * then pushes that tag, so it has to *exist*. `changeset publish` creates it;
 * announcing one without creating it fails the release after every package is
 * already on the registry, which is the worst place to fail.
 *
 * Two registries, for 30 days from 2026-11-14 (SteveGT96/nxgt-docker#58):
 * npm.softistx.com is the primary (`publishConfig.registry`, token
 * `$NPM_REGISTRY_PUBLISH_TOKEN`) and GitHub Packages still receives every
 * version as well (`$GITHUB_TOKEN`). A version already on one is skipped on
 * that one, so a re-run after a partial failure finishes the other.
 *
 * `@softistx/telemetry` and `@softistx/telemetry-otlp` are public on npmjs
 * (`publishConfig.registry` is npmjs, softistx/nxgt-telemetry#43): they go
 * there with `$NPM_TOKEN`, then are mirrored as the same package to
 * npm.softistx.com with `$NPM_REGISTRY_PUBLISH_TOKEN` (consumers route the whole scope
 * there, softistx/nxgt-telemetry#51), from `publish.yml` (`--only=npmjs`), each
 * step skipped when the version is already on that registry; the private
 * packages keep the two registries above (`--only=private`).
 *
 * Credentials never touch `~/.npmrc`: each publish gets a throwaway bunfig in
 * a private temp directory, removed straight after.
 */

import {
	appendFile,
	mkdtemp,
	readFile,
	rm as removePath,
	writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { $ } from 'bun';
import {
	inDependencyOrder,
	type Pkg,
	packagesFor,
	parseOnly,
	readPackages,
} from './publish/packages';
import {
	isAlreadyPublishedError,
	isPublished,
	NPMJS,
	publishFlags,
	type Registry,
	registriesFor,
	SOFTISTX,
} from './publish/registries';

/** One NDJSON event `changesets/action@v2` reads from `$CHANGESETS_OUTPUT`. */
export function changesetsGitTagEvent(
	packageName: string,
	tag: string,
): string {
	return `${JSON.stringify({ type: 'git-tag', tag, packageName })}\n`;
}

export async function appendChangesetsOutput(
	outputPath: string,
	packageName: string,
	tag: string,
): Promise<void> {
	await appendFile(outputPath, changesetsGitTagEvent(packageName, tag));
}

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');

/**
 * `bun publish` to one registry. The scope's url and token come from a
 * throwaway bunfig (mode 0600, in a private temp directory), so the other
 * registry's token is never offered to this one. `bun publish --registry` is
 * ignored when the manifest has `publishConfig.registry`, so that field is
 * pointed at the target while the call runs and the manifest is restored
 * whatever happens.
 */
export async function publishTo(
	pkg: Pkg,
	registry: Registry,
	dryRun = false,
): Promise<{ ok: boolean; output: string }> {
	const manifestPath = join(pkg.dir, 'package.json');
	const original = await readFile(manifestPath, 'utf8');
	const manifest = JSON.parse(original) as {
		publishConfig?: Record<string, unknown>;
	};
	const dir = await mkdtemp(join(tmpdir(), 'publish-'));
	try {
		const config = join(dir, 'bunfig.toml');
		await writeFile(
			config,
			`[install.scopes]\n"@softistx" = { url = "${registry.url}/", token = "$${registry.tokenEnv}" }\n`,
			{ mode: 0o600 },
		);
		manifest.publishConfig = {
			...manifest.publishConfig,
			registry: registry.url,
		};
		await writeFile(manifestPath, `${JSON.stringify(manifest, null, '\t')}\n`);
		// `--config=<path>`: Bun reads `--config <path>` as the tarball to publish.
		const flags = publishFlags(registry, dryRun);
		const result =
			await $`bun publish --config=${config} --registry=${registry.url} ${flags}`
				.cwd(pkg.dir)
				.quiet()
				.nothrow();
		return {
			ok: result.exitCode === 0,
			output: `${result.stdout.toString()}${result.stderr.toString()}`,
		};
	} finally {
		await writeFile(manifestPath, original);
		await removePath(dir, { recursive: true, force: true });
	}
}

export type Outcome = {
	publishedHere: boolean;
	primaryFailed: boolean;
	failedHere: boolean;
};

/** Publishes one package to each of its registries, skipping what is already there. */
export async function publishPackage(
	pkg: Pkg,
	deps: {
		isPublished: typeof isPublished;
		publishTo: typeof publishTo;
	} = { isPublished, publishTo },
): Promise<Outcome> {
	const outcome: Outcome = {
		publishedHere: false,
		primaryFailed: false,
		failedHere: false,
	};
	for (const registry of registriesFor(pkg)) {
		if (await deps.isPublished(pkg.name, pkg.version, fetch, registry)) {
			console.log(
				`  skip      ${pkg.name}@${pkg.version} on ${registry.name} (already published)`,
			);
			continue;
		}
		const { ok, output } = await deps.publishTo(pkg, registry);
		if (!ok && isAlreadyPublishedError(output)) {
			console.log(
				`  skipped   ${pkg.name}@${pkg.version} on ${registry.name} (already published, staged)`,
			);
			continue;
		}
		if (ok) {
			outcome.publishedHere = true;
			console.log(`  published ${pkg.name}@${pkg.version} to ${registry.name}`);
			continue;
		}
		outcome.failedHere = true;
		if (registry === SOFTISTX || registry === NPMJS) {
			outcome.primaryFailed = true;
		}
		console.error(`  FAILED    ${pkg.name}@${pkg.version} on ${registry.name}`);
		console.error(
			output
				.trim()
				.split('\n')
				.map((l) => `            ${l}`)
				.join('\n'),
		);
	}
	return outcome;
}

/**
 * `changesets/action` pushes this tag straight after, so create it here the
 * way `changeset publish` would. `--force` because a re-run after a partial
 * failure must not stop on a tag it already made.
 */
async function tagVersion(pkg: Pkg): Promise<void> {
	const tag = `${pkg.name}@${pkg.version}`;
	const tagged = await $`git tag --force ${tag}`.cwd(ROOT).quiet().nothrow();
	if (tagged.exitCode !== 0) {
		console.error(`  warning   could not tag ${tag}`);
		console.error(`            ${tagged.stderr.toString().trim()}`);
	}
	// v1 parsed this stdout line; keep it so a leftover runner still
	// creates GitHub releases. v2 reads `$CHANGESETS_OUTPUT` instead.
	console.log(`New tag: ${tag}`);
	const changesetsOutput = process.env.CHANGESETS_OUTPUT;
	if (changesetsOutput) {
		await appendChangesetsOutput(changesetsOutput, pkg.name, tag);
	}
}

async function main(): Promise<void> {
	// `--only=npmjs` (publish.yml) or `--only=private` (release.yml): required.
	const only = parseOnly(process.argv);
	const packages = packagesFor(inDependencyOrder(await readPackages()), only);
	let published = 0;
	let failed = 0;

	for (const pkg of packages) {
		const { publishedHere, primaryFailed, failedHere } =
			await publishPackage(pkg);
		if (failedHere) failed++;
		// The tag follows the primary: a GitHub Packages failure alone still
		// leaves the version live on npm.softistx.com, so it is tagged and the
		// run stays red for a manual re-run.
		if (publishedHere && !primaryFailed) {
			if (!failedHere) published++;
			await tagVersion(pkg);
		}
	}

	console.log(
		`\n${published} published, ${failed} failed, ` +
			`${packages.length - published - failed} already up to date.`,
	);

	if (failed > 0) {
		console.error(
			'\nA publish failed. A 401 or 403 means $NPM_REGISTRY_PUBLISH_TOKEN\n' +
				'(also the npmjs mirror), $GITHUB_TOKEN (`packages: write`) or $NPM_TOKEN lacks access. See AGENTS.md.',
		);
		process.exit(1);
	}
}

if (import.meta.main) {
	await main();
}
