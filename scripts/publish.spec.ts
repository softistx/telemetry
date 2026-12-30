import { afterEach, describe, expect, test } from 'bun:test';
import { publishPackage } from './publish';
import { inDependencyOrder, type Pkg } from './publish/packages';
import {
	isAlreadyPublishedError,
	isPublished,
	NPMJS,
	publishFlags,
} from './publish/registries';

const savedEnv = {
	NPM_TOKEN: process.env.NPM_TOKEN,
};

afterEach(() => {
	for (const [key, value] of Object.entries(savedEnv)) {
		if (value === undefined) delete process.env[key];
		else process.env[key] = value;
	}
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
		expect(await isPublished('@softistx/a', '1.0.0', answer(404))).toBe(false);
	});

	test('a listed version is published, an unlisted one is not', async () => {
		const doc = { versions: { '1.0.0': {} } };
		expect(await isPublished('@softistx/a', '1.0.0', answer(200, doc))).toBe(
			true,
		);
		expect(await isPublished('@softistx/a', '1.1.0', answer(200, doc))).toBe(
			false,
		);
	});

	test('a 401 or 403 throws instead of reading as not published', async () => {
		await expect(
			isPublished('@softistx/a', '1.0.0', answer(401)),
		).rejects.toThrow('401');
		await expect(
			isPublished('@softistx/a', '1.0.0', answer(403)),
		).rejects.toThrow('403');
	});

	test('reads npmjs, with NPM_TOKEN when it is set and none otherwise', async () => {
		const seen: { url: string; auth: string }[] = [];
		const fetcher = (async (url: string, init?: RequestInit) => {
			seen.push({
				url,
				auth: new Headers(init?.headers).get('authorization') ?? '',
			});
			return new Response(null, { status: 404 });
		}) as unknown as typeof fetch;
		process.env.NPM_TOKEN = 'p';
		await isPublished('@softistx/a', '1.0.0', fetcher);
		process.env.NPM_TOKEN = '';
		await isPublished('@softistx/a', '1.0.0', fetcher);
		expect(seen).toEqual([
			{ url: 'https://registry.npmjs.org/@softistx%2Fa', auth: 'Bearer p' },
			{ url: 'https://registry.npmjs.org/@softistx%2Fa', auth: '' },
		]);
	});
});

describe('publishFlags', () => {
	test('--access=public, --dry-run first', () => {
		expect(publishFlags(NPMJS)).toEqual(['--access=public']);
		expect(publishFlags(NPMJS, true)).toEqual(['--dry-run', '--access=public']);
	});
});

describe('E409 previously staged', () => {
	test('is skipped, not failed, however npm words it', () => {
		expect(
			isAlreadyPublishedError(
				'npm error code E409\nnpm error 409 Conflict - Cannot publish over previously staged version 0.3.1',
			),
		).toBe(true);
		expect(
			isAlreadyPublishedError(
				'409 Conflict - Cannot publish over the previously staged version',
			),
		).toBe(true);
		expect(isAlreadyPublishedError('E409 something else')).toBe(false);
		expect(isAlreadyPublishedError('npm error code E403')).toBe(false);
	});
});

describe('403 previously published', () => {
	const refused =
		'403 Forbidden: https://registry.npmjs.org/@softistx%2fa\n\n - ';

	test('is skipped, not failed', () => {
		expect(
			isAlreadyPublishedError(
				`${refused}You cannot publish over the previously published versions: 1.0.0.`,
			),
		).toBe(true);
	});

	test('stays a failure when the right to publish is missing', () => {
		expect(
			isAlreadyPublishedError(
				`${refused}You do not have permission to publish "@softistx/a". Are you logged in as the correct user?`,
			),
		).toBe(false);
	});
});

describe('publishPackage', () => {
	const pkg = { name: '@softistx/a', version: '1.0.0', dir: '/x' } as Pkg;
	const run = (
		already: boolean,
		result: { ok: boolean; output: string },
	): { calls: string[]; outcome: ReturnType<typeof publishPackage> } => {
		const calls: string[] = [];
		const deps = {
			isPublished: async () => already,
			sleep: async () => {},
			publishTo: async (_p: Pkg, registry: { name: string }) => {
				calls.push(registry.name);
				return result;
			},
		};
		return {
			calls,
			outcome: publishPackage(
				pkg,
				deps as unknown as Parameters<typeof publishPackage>[1],
			),
		};
	};

	test('publishes to npmjs only', async () => {
		const { calls, outcome } = run(false, { ok: true, output: '' });
		expect(await outcome).toEqual({ published: true, failed: false });
		expect(calls).toEqual(['npmjs']);
	});

	test('skips a version already on npm', async () => {
		const { calls, outcome } = run(true, { ok: true, output: '' });
		expect(await outcome).toEqual({ published: false, failed: false });
		expect(calls).toEqual([]);
	});

	test('reads E409 previously staged as published', async () => {
		const { outcome } = run(false, {
			ok: false,
			output: 'E409 Cannot publish over previously staged version 1.0.0',
		});
		expect(await outcome).toEqual({ published: false, failed: false });
	});

	test('reports a failure', async () => {
		const quiet = console.error;
		console.error = () => {};
		const { outcome } = run(false, { ok: false, output: 'E500' });
		const result = await outcome;
		console.error = quiet;
		expect(result).toEqual({ published: false, failed: true });
	});

	test('a 401 or 403 from the registry read stops the run', async () => {
		const deps = {
			isPublished: async () => {
				throw new Error('@softistx/a: npmjs answered 403');
			},
			sleep: async () => {},
			publishTo: async () => ({ ok: true, output: '' }),
		};
		await expect(
			publishPackage(
				pkg,
				deps as unknown as Parameters<typeof publishPackage>[1],
			),
		).rejects.toThrow('403');
	});
});
