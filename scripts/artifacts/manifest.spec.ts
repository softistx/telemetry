import { describe, expect, test } from 'bun:test';
import { accessProblems, manifestShapeProblems } from './manifest';

describe('manifestShapeProblems', () => {
	const adapter = (
		peerDependencies: Record<string, string>,
		name = '@nxgt/mongo-meilisearch',
	) => ({
		name,
		peerDependencies,
	});

	test('accepts a caret range on a sibling', () => {
		expect(
			manifestShapeProblems([
				{ name: '@nxgt/mongo' },
				adapter({ '@nxgt/mongo': '^0.2.0' }),
			]),
		).toEqual([]);
	});

	test('refuses an exact pin on a sibling: two copies, two ValidationError classes', () => {
		const problems = manifestShapeProblems([
			{ name: '@nxgt/mongo' },
			adapter({ '@nxgt/mongo': '0.2.0' }),
		]);
		expect(problems).toEqual([
			expect.stringContaining('pins a sibling exactly'),
		]);
	});

	test('refuses a package that lists itself', () => {
		const problems = manifestShapeProblems([
			{ name: '@nxgt/mongo', dependencies: { '@nxgt/mongo': '.' } },
		]);
		expect(problems).toEqual([expect.stringContaining('lists itself')]);
	});

	/** `bun pm pack` resolves every `workspace:`; one left means it did not. */
	test('refuses a workspace: left in a field a consumer installs, and not in devDependencies', () => {
		expect(
			manifestShapeProblems([
				{ name: '@nxgt/mongo' },
				{
					name: '@nxgt/mongo-meilisearch',
					peerDependencies: { '@nxgt/mongo': 'workspace:^' },
					devDependencies: { '@nxgt/mongo': 'workspace:^' },
				},
			]),
		).toEqual([
			'@nxgt/mongo-meilisearch: peerDependencies.@nxgt/mongo = workspace:^, ' +
				'which `bun pm pack` should have resolved',
		]);
	});

	test('refuses link: and file: where a consumer installs, and not in devDependencies', () => {
		expect(
			manifestShapeProblems([
				{
					name: '@nxgt/mongo',
					dependencies: { a: 'link:../a' },
					optionalDependencies: { b: 'file:../b' },
					devDependencies: { c: 'link:../c' },
				},
			]),
		).toEqual([
			'@nxgt/mongo: dependencies.a = link:../a',
			'@nxgt/mongo: optionalDependencies.b = file:../b',
		]);
	});
});

describe('accessProblems', () => {
	const privateConfig = {
		registry: 'https://npm.softistx.com',
		access: 'restricted',
	};
	const publicConfig = {
		registry: 'https://registry.npmjs.org',
		access: 'public',
	};

	test('accepts the private config on a private package', () => {
		expect(
			accessProblems({
				name: '@softistx/telemetry-hono',
				publishConfig: privateConfig,
			}),
		).toEqual([]);
	});

	test('accepts the public config on the two public packages', () => {
		for (const name of ['@softistx/telemetry', '@softistx/telemetry-otlp']) {
			expect(accessProblems({ name, publishConfig: publicConfig })).toEqual([]);
		}
	});

	test('refuses the public config on a private package', () => {
		expect(
			accessProblems({
				name: '@softistx/telemetry-mongo',
				publishConfig: publicConfig,
			}),
		).toEqual([
			'@softistx/telemetry-mongo: publishConfig must be { registry: "https://npm.softistx.com", access: "restricted" } (this package is private)',
		]);
	});

	test('refuses the private config on a public package', () => {
		expect(
			accessProblems({
				name: '@softistx/telemetry-otlp',
				publishConfig: privateConfig,
			}),
		).toEqual([
			'@softistx/telemetry-otlp: publishConfig must be { registry: "https://registry.npmjs.org", access: "public" } (this package is public on npmjs)',
		]);
	});

	test('refuses a package with no publishConfig', () => {
		expect(accessProblems({ name: '@softistx/telemetry-hono' })).toHaveLength(
			1,
		);
		expect(accessProblems({ name: '@softistx/telemetry' })).toHaveLength(1);
	});

	test('refuses npmjs with restricted access', () => {
		expect(
			accessProblems({
				name: '@softistx/telemetry',
				publishConfig: { ...publicConfig, access: 'restricted' },
			}),
		).toHaveLength(1);
	});
});
