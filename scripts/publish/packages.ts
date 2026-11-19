import { join } from 'node:path';

const ROOT = new URL('../..', import.meta.url).pathname.replace(/\/$/, '');

export type Pkg = {
	name: string;
	version: string;
	dir: string;
	deps: Set<string>;
	/** `publishConfig.registry` of the manifest. */
	registry?: string;
};

export type Only = 'npmjs' | 'private';

/** `--only=npmjs|private`, required: the two workflows hold different tokens, so each publishes its own packages. */
export function parseOnly(argv: readonly string[]): Only {
	const value = argv
		.find((a) => a.startsWith('--only='))
		?.slice('--only='.length);
	if (value === 'npmjs' || value === 'private') return value;
	throw new Error(
		`--only=npmjs or --only=private is required, got ${value === undefined ? 'nothing' : `"${value}"`}`,
	);
}

/** The packages that go to npmjs (`publishConfig.registry` is npmjs) or to the private registries. */
export function packagesFor<T extends Pick<Pkg, 'registry'>>(
	pkgs: readonly T[],
	only: Only,
): T[] {
	return pkgs.filter(
		(p) => (p.registry === 'https://registry.npmjs.org') === (only === 'npmjs'),
	);
}

export async function readPackages(): Promise<Pkg[]> {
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
