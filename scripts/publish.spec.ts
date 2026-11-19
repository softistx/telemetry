import { afterEach, describe, expect, test } from 'bun:test';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
	appendChangesetsOutput,
	changesetsGitTagEvent,
	publishPackage,
} from './publish';
import {
	inDependencyOrder,
	type Pkg,
	packagesFor,
	parseOnly,
} from './publish/packages';
import {
	GITHUB_PACKAGES,
	isAlreadyPublishedError,
	isPublished,
	NPMJS,
	NPMJS_MIRROR,
	publishFlags,
	REGISTRIES,
	registriesFor,
	SOFTISTX,
} from './publish/registries';

const savedEnv = {
	NPM_TOKEN: process.env.NPM_TOKEN,
	NPM_REGISTRY_PUBLISH_TOKEN: process.env.NPM_REGISTRY_PUBLISH_TOKEN,
	GITHUB_TOKEN: process.env.GITHUB_TOKEN,
};

afterEach(() => {
	for (const [key, value] of Object.entries(savedEnv)) {
		if (value === undefined) delete process.env[key];
		else process.env[key] = value;
	}
});

describe('changesets/action@v2 output', () => {
	test('emits one NDJSON git-tag event per line', () => {
		const line = changesetsGitTagEvent(
			'@softistx/shared',
			'@softistx/shared@1.2.3',
		);
		expect(line.endsWith('\n')).toBe(true);
		expect(JSON.parse(line)).toEqual({
			type: 'git-tag',
			tag: '@softistx/shared@1.2.3',
			packageName: '@softistx/shared',
		});
	});

	test('appends events so a second publish does not clobber the first', async () => {
		const dir = await mkdtemp(join(tmpdir(), 'changesets-output-'));
		const path = join(dir, 'output.ndjson');
		await appendChangesetsOutput(
			path,
			'@softistx/i18n',
			'@softistx/i18n@1.0.3',
		);
		await appendChangesetsOutput(
			path,
			'@softistx/shared',
			'@softistx/shared@1.0.4',
		);
		const raw = await readFile(path, 'utf8');
		const events = raw
			.trim()
			.split('\n')
			.map((line) => JSON.parse(line));
		expect(events).toEqual([
			{
				type: 'git-tag',
				tag: '@softistx/i18n@1.0.3',
				packageName: '@softistx/i18n',
			},
			{
				type: 'git-tag',
				tag: '@softistx/shared@1.0.4',
				packageName: '@softistx/shared',
			},
		]);
	});
});

describe('inDependencyOrder', () => {
	const pkg = (name: string, deps: string[] = []): Pkg => ({
		name,
		version: '1.0.0',
		dir: `/packages/${name}`,
		deps: new Set(deps),
	});

	test('publishes a dependency before the package that needs it', () => {
		const order = inDependencyOrder([
			pkg('@softistx/app', ['@softistx/core']),
			pkg('@softistx/core'),
			pkg('@softistx/plugin', ['@softistx/app']),
		]);
		expect(order.map((p) => p.name)).toEqual([
			'@softistx/core',
			'@softistx/app',
			'@softistx/plugin',
		]);
	});

	test('a dependency outside the workspace waits for nothing', () => {
		const order = inDependencyOrder([
			pkg('@softistx/one', ['@softistx/elsewhere']),
		]);
		expect(order.map((p) => p.name)).toEqual(['@softistx/one']);
	});

	test('names the packages in a cycle rather than looping', () => {
		expect(() =>
			inDependencyOrder([
				pkg('@softistx/a', ['@softistx/b']),
				pkg('@softistx/b', ['@softistx/a']),
			]),
		).toThrow('dependency cycle between: @softistx/a, @softistx/b');
	});
});

describe('isPublished', () => {
	const answer = (status: number, body?: unknown) =>
		(async () =>
			new Response(body === undefined ? null : JSON.stringify(body), {
				status,
			})) as unknown as typeof fetch;

	test('a 404 means never published', async () => {
		process.env.GITHUB_TOKEN = 't';
		expect(await isPublished('@softistx/a', '1.0.0', answer(404))).toBe(false);
	});

	test('a listed version is published, an unlisted one is not', async () => {
		process.env.GITHUB_TOKEN = 't';
		const doc = { versions: { '1.0.0': {} } };
		expect(await isPublished('@softistx/a', '1.0.0', answer(200, doc))).toBe(
			true,
		);
		expect(await isPublished('@softistx/a', '1.1.0', answer(200, doc))).toBe(
			false,
		);
	});

	test('a 401 or 403 throws instead of reading as not published', async () => {
		process.env.GITHUB_TOKEN = 't';
		await expect(
			isPublished('@softistx/a', '1.0.0', answer(401)),
		).rejects.toThrow('401');
		await expect(
			isPublished('@softistx/a', '1.0.0', answer(403)),
		).rejects.toThrow('403');
	});

	test('reads the registry it is given, with that registry token', async () => {
		process.env.NPM_REGISTRY_PUBLISH_TOKEN = 'p';
		let seen: { url: string; auth: string } | undefined;
		const fetcher = (async (url: string, init?: RequestInit) => {
			seen = {
				url,
				auth: new Headers(init?.headers).get('authorization') ?? '',
			};
			return new Response(null, { status: 404 });
		}) as unknown as typeof fetch;
		expect(await isPublished('@softistx/a', '1.0.0', fetcher, SOFTISTX)).toBe(
			false,
		);
		expect(seen).toEqual({
			url: 'https://npm.softistx.com/@softistx%2Fa',
			auth: 'Bearer p',
		});
	});

	test('names the missing token of the registry', async () => {
		process.env.NPM_REGISTRY_PUBLISH_TOKEN = '';
		await expect(
			isPublished('@softistx/a', '1.0.0', answer(404), SOFTISTX),
		).rejects.toThrow('NPM_REGISTRY_PUBLISH_TOKEN is unset');
		process.env.GITHUB_TOKEN = 't';
		expect(
			await isPublished('@softistx/a', '1.0.0', answer(404), GITHUB_PACKAGES),
		).toBe(false);
	});
});

describe('npmjs', () => {
	test('a package whose publishConfig is npmjs goes there, then is mirrored to npm.softistx.com', () => {
		expect(registriesFor({ registry: 'https://registry.npmjs.org' })).toEqual([
			NPMJS,
			NPMJS_MIRROR,
		]);
		expect(NPMJS_MIRROR.url).toBe(SOFTISTX.url);
		expect(NPMJS_MIRROR.tokenEnv).toBe('NPM_REGISTRY_PUBLISH_TOKEN');
		expect(publishFlags(NPMJS_MIRROR)).toEqual(['--access=public']);
		expect(registriesFor({ registry: 'https://npm.softistx.com' })).toEqual([
			SOFTISTX,
			GITHUB_PACKAGES,
		]);
	});

	test('reads npmjs with no token', async () => {
		process.env.NPM_TOKEN = '';
		const fetcher = (async () =>
			new Response(JSON.stringify({ versions: { '1.0.0': {} } }), {
				status: 200,
			})) as unknown as typeof fetch;
		expect(await isPublished('@softistx/a', '1.0.0', fetcher, NPMJS)).toBe(
			true,
		);
	});

	test('E409 previously staged reads as published', () => {
		expect(
			isAlreadyPublishedError(
				'npm error code E409\nnpm error 409 Conflict - Cannot publish over previously staged version 0.3.1',
			),
		).toBe(true);
		expect(isAlreadyPublishedError('npm error code E403')).toBe(false);
	});
});

describe('registry routing', () => {
	test('no publishConfig or an unknown registry goes to the private registries', () => {
		expect(registriesFor({})).toEqual([...REGISTRIES]);
		expect(registriesFor({ registry: undefined })).toEqual([...REGISTRIES]);
		expect(registriesFor({ registry: 'https://example.com' })).toEqual([
			...REGISTRIES,
		]);
	});
});

describe('publishFlags', () => {
	test('--access=public only for npmjs', () => {
		expect(publishFlags(NPMJS)).toEqual(['--access=public']);
		expect(publishFlags(SOFTISTX)).toEqual([]);
		expect(publishFlags(GITHUB_PACKAGES)).toEqual([]);
	});

	test('--dry-run comes first', () => {
		expect(publishFlags(NPMJS, true)).toEqual(['--dry-run', '--access=public']);
		expect(publishFlags(SOFTISTX, true)).toEqual(['--dry-run']);
	});
});

describe('--only', () => {
	const pkgs = [
		{ name: 'a', registry: 'https://registry.npmjs.org' },
		{ name: 'b', registry: 'https://npm.softistx.com' },
		{ name: 'c' },
	];

	test('npmjs keeps the packages published there', () => {
		expect(packagesFor(pkgs, 'npmjs').map((p) => p.name)).toEqual(['a']);
	});

	test('private keeps the others, a package with no publishConfig included', () => {
		expect(packagesFor(pkgs, 'private').map((p) => p.name)).toEqual(['b', 'c']);
	});

	test('parseOnly requires npmjs or private', () => {
		expect(parseOnly(['bun', 'publish.ts', '--only=npmjs'])).toBe('npmjs');
		expect(parseOnly(['--only=private'])).toBe('private');
		expect(() => parseOnly(['bun', 'publish.ts'])).toThrow(
			'--only=npmjs or --only=private is required, got nothing',
		);
		expect(() => parseOnly(['--only=github'])).toThrow('got "github"');
	});
});

describe('E409 previously staged', () => {
	test('is skipped, not failed, however npm words it', () => {
		expect(
			isAlreadyPublishedError(
				'409 Conflict - Cannot publish over the previously staged version',
			),
		).toBe(true);
		expect(isAlreadyPublishedError('E409 something else')).toBe(false);
	});
});

describe('publishPackage on an npmjs package', () => {
	const pkg = {
		name: '@softistx/a',
		version: '1.0.0',
		dir: '/x',
		registry: NPMJS.url,
	} as unknown as Pkg;
	const run = (onRegistry: Set<string>, failMirror: boolean) => {
		const published: string[] = [];
		const deps = {
			isPublished: async (
				_n: string,
				_v: string,
				_f: unknown,
				registry: { name: string },
			) => onRegistry.has(registry.name),
			publishTo: async (_p: Pkg, registry: { name: string }) => {
				const ok = !(failMirror && registry === NPMJS_MIRROR);
				if (ok) published.push(registry.name);
				return { ok, output: ok ? '' : 'E500' };
			},
		};
		return {
			published,
			result: publishPackage(
				pkg,
				deps as unknown as Parameters<typeof publishPackage>[1],
			),
		};
	};

	test('a mirror failure leaves the primary published, not failed', async () => {
		const quiet = console.error;
		console.error = () => {};
		const { published, result } = run(new Set(), true);
		const outcome = await result;
		console.error = quiet;
		expect(published).toEqual([NPMJS.name]);
		expect(outcome.publishedHere).toBe(true);
		expect(outcome.primaryFailed).toBe(false);
		expect(outcome.failedHere).toBe(true);
	});

	test('a re-run skips npmjs and retries the mirror', async () => {
		const { published, result } = run(new Set([NPMJS.name]), false);
		const outcome = await result;
		expect(published).toEqual([NPMJS_MIRROR.name]);
		expect(outcome.failedHere).toBe(false);
	});
});
