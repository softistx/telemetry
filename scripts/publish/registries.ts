/** The registry a version is published to. */
export type Registry = {
	name: string;
	url: string;
	tokenEnv: string;
	/** Reads need no token (a public registry); only the publish does. */
	anonymousRead?: boolean;
	/** `bun publish --access` for this registry. */
	access?: 'restricted';
};

/**
 * The only registry: every package is private on npmjs. Published by
 * `publish.yml` only, with the org secret `NPM_TOKEN`.
 */
export const NPMJS: Registry = {
	name: 'npmjs',
	url: 'https://registry.npmjs.org',
	tokenEnv: 'NPM_TOKEN',
	anonymousRead: true,
	access: 'restricted',
};

/** `bun publish` flags: `--dry-run` when asked, and `--access=restricted`. */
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
