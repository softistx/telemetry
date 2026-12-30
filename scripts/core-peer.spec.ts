import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';
import { ROOT } from './artifacts/packages';

const CORE = '@softistx/telemetry';

type Manifest = {
	version: string;
	dependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
	peerDependenciesMeta?: Record<string, { optional?: boolean }>;
};

const read = (folder: string): Promise<Manifest> =>
	Bun.file(join(ROOT, 'packages', folder, 'package.json')).json();

/**
 * One copy of the core means one AsyncLocalStorage. A dependency would let an
 * install hold two, so every integration asks for it as a required peer.
 */
describe('the core is a required peer of every integration', () => {
	const integrations = [
		...new Bun.Glob('telemetry-*/package.json').scanSync(
			join(ROOT, 'packages'),
		),
	].map((file) => file.replace('/package.json', ''));

	test.each(integrations)('%s', async (folder) => {
		const manifest = await read(folder);
		const core = await read('telemetry');
		const range = manifest.peerDependencies?.[CORE] ?? '';
		expect(manifest.dependencies?.[CORE]).toBeUndefined();
		expect(manifest.peerDependenciesMeta?.[CORE]?.optional).not.toBe(true);
		expect(manifest.devDependencies?.[CORE]).toBe('workspace:^');
		expect(range).toEndWith('<1.0.0');
		expect(Bun.semver.satisfies(core.version, range)).toBe(true);
	});
});
