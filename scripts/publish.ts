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
 * checking the action version in `.github/workflows/publish.yml`. The action
 * then pushes that tag, so it has to *exist*. `changeset publish` creates it;
 * announcing one without creating it fails the release after every package is
 * already on the registry, which is the worst place to fail.
 *
 * One registry: every package is public on npmjs (`publishConfig` is
 * `{ registry: "https://registry.npmjs.org", access: "public" }`) and goes
 * there with `$NPM_TOKEN`, from `publish.yml` only. A version already on npm is
 * skipped, and an E409 "previously staged" counts as published, so a re-run
 * after a partial failure finishes the rest.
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
import { inDependencyOrder, type Pkg, readPackages } from './publish/packages';
import {
	isAlreadyPublishedError,
	isPublished,
	NPMJS,
	publishFlags,
	type Registry,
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
 * `bun publish` to npmjs. The scope's url and token come from a throwaway
 * bunfig (mode 0600, in a private temp directory). `bun publish --registry` is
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
	published: boolean;
	failed: boolean;
};

/** Publishes one package to npmjs, skipping a version already there. */
export async function publishPackage(
	pkg: Pkg,
	deps: {
		isPublished: typeof isPublished;
		publishTo: typeof publishTo;
	} = { isPublished, publishTo },
): Promise<Outcome> {
	if (await deps.isPublished(pkg.name, pkg.version, fetch, NPMJS)) {
		console.log(
			`  skip      ${pkg.name}@${pkg.version} on ${NPMJS.name} (already published)`,
		);
		return { published: false, failed: false };
	}
	const { ok, output } = await deps.publishTo(pkg, NPMJS);
	if (!ok && isAlreadyPublishedError(output)) {
		console.log(
			`  skipped   ${pkg.name}@${pkg.version} on ${NPMJS.name} (already published, staged)`,
		);
		return { published: false, failed: false };
	}
	if (ok) {
		console.log(`  published ${pkg.name}@${pkg.version} to ${NPMJS.name}`);
		return { published: true, failed: false };
	}
	console.error(`  FAILED    ${pkg.name}@${pkg.version} on ${NPMJS.name}`);
	console.error(
		output
			.trim()
			.split('\n')
			.map((l) => `            ${l}`)
			.join('\n'),
	);
	return { published: false, failed: true };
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
	const packages = inDependencyOrder(await readPackages());
	let published = 0;
	let failed = 0;

	for (const pkg of packages) {
		const outcome = await publishPackage(pkg);
		if (outcome.failed) failed++;
		if (outcome.published) {
			published++;
			await tagVersion(pkg);
		}
	}

	console.log(
		`\n${published} published, ${failed} failed, ` +
			`${packages.length - published - failed} already up to date.`,
	);

	if (failed > 0) {
		console.error(
			'\nA publish failed. A 401 or 403 means $NPM_TOKEN lacks access. See AGENTS.md.',
		);
		process.exit(1);
	}
}

if (import.meta.main) {
	await main();
}
