import type { Pkg } from './packages';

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

/**
 * The self-hosted registry as the mirror of an npmjs package: consumers route
 * the whole `@softistx` scope to npm.softistx.com, so a package public on npmjs
 * must be there too (softistx/nxgt-telemetry#51). Same URL as `SOFTISTX`, but
 * the publish authenticates with `$NPM_REGISTRY_PUBLISH_TOKEN`, the org secret
 * that has publish rights there (`NPM_REGISTRY_TOKEN` only installs), and the tarball keeps its public access.
 */
export const NPMJS_MIRROR: Registry = {
	name: 'npm.softistx.com (mirror)',
	url: SOFTISTX.url,
	tokenEnv: 'NPM_REGISTRY_PUBLISH_TOKEN',
	access: 'public',
};

/** The private packages' registries. */
export const REGISTRIES: readonly Registry[] = [SOFTISTX, GITHUB_PACKAGES];

/** A package whose `publishConfig.registry` is npmjs goes to npmjs, then is mirrored to npm.softistx.com; the others (and a manifest with no `publishConfig`) go to the private registries. */
export function registriesFor(pkg: Pick<Pkg, 'registry'>): readonly Registry[] {
	return pkg.registry === NPMJS.url ? [NPMJS, NPMJS_MIRROR] : REGISTRIES;
}

/** `bun publish` flags: `--access=public` only for a registry that declares it (npmjs). */
export function publishFlags(registry: Registry, dryRun = false): string[] {
	return [
		...(dryRun ? ['--dry-run'] : []),
		...(registry.access ? [`--access=${registry.access}`] : []),
	];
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
