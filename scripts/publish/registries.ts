/** The registry a version is published to. */
export type Registry = {
	name: string;
	url: string;
	tokenEnv: string;
	/** Reads need no token (a public registry); only the publish does. */
	anonymousRead?: boolean;
	/** `bun publish --access` for this registry. */
	access?: 'public';
};

/**
 * The only registry: every package is public on npmjs. Published by
 * `publish.yml` only, with the org secret `NPM_TOKEN`.
 */
export const NPMJS: Registry = {
	name: 'npmjs',
	url: 'https://registry.npmjs.org',
	tokenEnv: 'NPM_TOKEN',
	anonymousRead: true,
	access: 'public',
};

/** `bun publish` flags: `--dry-run` when asked, and `--access=public`. */
export function publishFlags(registry: Registry, dryRun = false): string[] {
	return [
		...(dryRun ? ['--dry-run'] : []),
		...(registry.access ? [`--access=${registry.access}`] : []),
	];
}

/**
 * npm refuses a version it already has: E409 "Cannot publish over previously
 * staged version" while it is not visible yet (several tag runs of one commit),
 * or 403 "You cannot publish over the previously published versions". Neither
 * is a failure. A 403 for a missing right says neither and stays one.
 */
export function isAlreadyPublishedError(output: string): boolean {
	return (
		/E409|409 Conflict|E403|403 Forbidden/i.test(output) &&
		/previously staged version|cannot publish over|previously published/i.test(
			output,
		)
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
	registry: Registry = NPMJS,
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
			`${name}: ${registry.name} answered ${res.status} (a 401 or 403 means NPM_TOKEN lacks access)`,
		);
	}
	const doc = (await res.json().catch(() => null)) as {
		versions?: Record<string, unknown>;
	} | null;
	return doc?.versions?.[version] !== undefined;
}
