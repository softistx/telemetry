/**
 * Whether npm's registry knows the package. A network failure answers no.
 * A peer on no public registry answers no here: only an optional one may be.
 */
export async function onRegistry(name: string): Promise<boolean> {
	const res = await fetch(
		`https://registry.npmjs.org/${name.replace('/', '%2F')}`,
		{ method: 'HEAD' },
	).catch(() => null);
	return res?.ok ?? false;
}
