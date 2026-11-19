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
 * there alone, with `$NPM_TOKEN`, from `publish.yml` (`--only=npmjs`); the
 * private packages keep the two registries above (`--only=private`).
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

/** One registry a version is published to; every read and write needs a token. */
export type Registry = {
	name: string;
	url: string;
	tokenEnv: string;
	/** Reads need no token (a public registry); only the publish does. */
	anonymousRead?: boolean;
	/** `bun publish --access` for this registry. */
	access?: 'public';
};

/** The primary: the self-hosted registry. */
export const SOFTISTX: Registry = {
	name: 'npm.softistx.com',
	url: 'https://npm.softistx.com',
	tokenEnv: 'NPM_REGISTRY_PUBLISH_TOKEN',
};

/** The second copy, kept for 30 days (until 2026-12-14). */
export const GITHUB_PACKAGES: Registry = {
	name: 'GitHub Packages',
	url: 'https://npm.pkg.github.com',
	tokenEnv: 'GITHUB_TOKEN',
};

/**
 * The public registry: `@softistx/telemetry` and `@softistx/telemetry-otlp`
 * (softistx/nxgt-telemetry#43). Published by `publish.yml` only, with the org
 * secret `NPM_TOKEN`.
 */
export const NPMJS: Registry = {
	name: 'npmjs',
	url: 'https://registry.npmjs.org',
	tokenEnv: 'NPM_TOKEN',
	anonymousRead: true,
	access: 'public',
};

/** The private packages' registries. */
export const REGISTRIES: readonly Registry[] = [SOFTISTX, GITHUB_PACKAGES];

/** A package whose `publishConfig.registry` is npmjs goes there alone; the others go to the private registries. */
export function registriesFor(pkg: Pick<Pkg, 'registry'>): readonly Registry[] {
	return pkg.registry === NPMJS.url ? [NPMJS] : REGISTRIES;
}

/**
 * npm answers E409 "Cannot publish over previously staged version" when the
 * version was just published and is not visible yet (several tag runs of one
 * commit): it is on its way, not a failure.
 */
export function isAlreadyPublishedError(output: string): boolean {
	return (
		/E409|409 Conflict/i.test(output) &&
		/previously staged version|cannot publish over/i.test(output)
	);
}

export type Pkg = {
	name: string;
	version: string;
	dir: string;
	deps: Set<string>;
	/** `publishConfig.registry` of the manifest. */
	registry?: string;
};

async function readPackages(): Promise<Pkg[]> {
	const pkgs: Pkg[] = [];
	for (const rel of [
		...new Bun.Glob('packages/*/package.json').scanSync(ROOT),
	].sort()) {
		const m = await Bun.file(join(ROOT, rel)).json();
		if (m.private) continue;
		const deps = new Set<string>();
		for (const field of ['dependencies', 'peerDependencies']) {
			for (const dep of Object.keys(m[field] ?? {})) {
				if (dep.startsWith('@softistx/')) deps.add(dep);
			}
		}
		pkgs.push({
			name: m.name,
			version: m.version,
			dir: join(ROOT, rel.replace(/\/package\.json$/, '')),
			deps,
			registry: m.publishConfig?.registry,
		});
	}
	return pkgs;
}

/** Dependencies first, so a consumer is never on the registry before its dependency. */
export function inDependencyOrder(pkgs: Pkg[]): Pkg[] {
	const byName = new Map(pkgs.map((p) => [p.name, p]));
	const done = new Set<string>();
	const order: Pkg[] = [];
	while (order.length < pkgs.length) {
		const ready = pkgs.filter(
			(p) =>
				!done.has(p.name) &&
				[...p.deps].every((d) => !byName.has(d) || done.has(d)),
		);
		if (ready.length === 0) {
			const stuck = pkgs.filter((p) => !done.has(p.name)).map((p) => p.name);
			throw new Error(`dependency cycle between: ${stuck.join(', ')}`);
		}
		for (const p of ready) {
			order.push(p);
			done.add(p.name);
		}
	}
	return order;
}

/**
 * Already on the registry at this exact version? Then there is nothing to do.
 * This reads the package's document and looks the version up. Only a 404
 * means "never published"; a 401 or 403 is a token problem and throws rather
 * than letting `bun publish` try a version that may exist.
 */
export async function isPublished(
	name: string,
	version: string,
	fetcher: typeof fetch = fetch,
	registry: Registry = GITHUB_PACKAGES,
): Promise<boolean> {
	const token = process.env[registry.tokenEnv];
	if (!token && !registry.anonymousRead) {
		throw new Error(
			`${registry.tokenEnv} is unset: it authenticates the ${registry.name} reads and publishes`,
		);
	}
	const res = await fetcher(`${registry.url}/${name.replace('/', '%2F')}`, {
		headers: token ? { authorization: `Bearer ${token}` } : {},
	});
	if (res.status === 404) return false;
	if (!res.ok) {
		throw new Error(
			`${name}: ${registry.name} answered ${res.status} (a 401 or 403 means the token lacks packages access)`,
		);
	}
	const doc = (await res.json().catch(() => null)) as {
		versions?: Record<string, unknown>;
	} | null;
	return doc?.versions?.[version] !== undefined;
}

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
		const flags = [
			...(dryRun ? ['--dry-run'] : []),
			...(registry.access ? [`--access=${registry.access}`] : []),
		];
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

async function main(): Promise<void> {
	// `--only=npmjs` (publish.yml) or `--only=private` (release.yml): the two
	// workflows hold different tokens, so each publishes its own packages.
	const only = process.argv
		.find((a) => a.startsWith('--only='))
		?.slice('--only='.length);
	if (only !== undefined && only !== 'npmjs' && only !== 'private') {
		throw new Error(`--only takes npmjs or private, not ${only}`);
	}
	const packages = inDependencyOrder(await readPackages()).filter(
		(p) =>
			only === undefined ||
			(registriesFor(p)[0] === NPMJS) === (only === 'npmjs'),
	);
	let published = 0;
	let failed = 0;
	const changesetsOutput = process.env.CHANGESETS_OUTPUT;

	for (const pkg of packages) {
		let publishedHere = false;
		let primaryFailed = false;
		let failedHere = false;
		for (const registry of registriesFor(pkg)) {
			if (await isPublished(pkg.name, pkg.version, fetch, registry)) {
				console.log(
					`  skip      ${pkg.name}@${pkg.version} on ${registry.name} (already published)`,
				);
				continue;
			}
			const { ok, output } = await publishTo(pkg, registry);
			if (!ok && isAlreadyPublishedError(output)) {
				console.log(
					`  skipped   ${pkg.name}@${pkg.version} on ${registry.name} (already published, staged)`,
				);
				continue;
			}
			if (ok) {
				publishedHere = true;
				console.log(
					`  published ${pkg.name}@${pkg.version} to ${registry.name}`,
				);
			} else {
				failedHere = true;
				if (registry === SOFTISTX || registry === NPMJS) primaryFailed = true;
				console.error(
					`  FAILED    ${pkg.name}@${pkg.version} on ${registry.name}`,
				);
				console.error(
					output
						.trim()
						.split('\n')
						.map((l) => `            ${l}`)
						.join('\n'),
				);
			}
		}

		if (failedHere) failed++;
		// The tag follows the primary: a GitHub Packages failure alone still
		// leaves the version live on npm.softistx.com, so it is tagged and the
		// run stays red for a manual re-run.
		if (publishedHere && !primaryFailed) {
			if (!failedHere) published++;

			// `changesets/action` pushes this tag straight after, so create it
			// here the way `changeset publish` would. `--force` because a re-run
			// after a partial failure must not stop on a tag it already made.
			const tag = `${pkg.name}@${pkg.version}`;
			const tagged = await $`git tag --force ${tag}`
				.cwd(ROOT)
				.quiet()
				.nothrow();
			if (tagged.exitCode !== 0) {
				console.error(`  warning   could not tag ${tag}`);
				console.error(`            ${tagged.stderr.toString().trim()}`);
			}

			// v1 parsed this stdout line; keep it so a leftover runner still
			// creates GitHub releases. v2 reads `$CHANGESETS_OUTPUT` instead.
			console.log(`New tag: ${tag}`);
			if (changesetsOutput) {
				await appendChangesetsOutput(changesetsOutput, pkg.name, tag);
			}
		}
	}

	console.log(
		`\n${published} published, ${failed} failed, ` +
			`${packages.length - published - failed} already up to date.`,
	);

	if (failed > 0) {
		console.error(
			'\nA publish failed. A 401 or 403 means $NPM_REGISTRY_PUBLISH_TOKEN,\n' +
				'$GITHUB_TOKEN (`packages: write`) or $NPM_TOKEN lacks access. See AGENTS.md.',
		);
		process.exit(1);
	}
}

if (import.meta.main) {
	await main();
}
