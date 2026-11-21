import { describe, expect, test } from 'bun:test';
import { publishPackage } from './publish';
import type { Pkg } from './publish/packages';

const PACKUMENT = 'Failed to save packument. Try again later.';

describe('publishPackage retry wiring', () => {
	const pkg = { name: '@softistx/a', version: '1.0.0', dir: '/x' } as Pkg;
	const quiet = () => {
		const log = console.log;
		const error = console.error;
		console.log = () => {};
		console.error = () => {};
		return () => {
			console.log = log;
			console.error = error;
		};
	};

	function run(
		answers: { ok: boolean; output: string }[],
		onRegistry: boolean[] = [false],
	) {
		const sleeps: number[] = [];
		let calls = 0;
		let reads = 0;
		const deps = {
			isPublished: async () => onRegistry[reads++] ?? false,
			sleep: async (ms: number) => {
				sleeps.push(ms);
			},
			publishTo: async () =>
				answers[Math.min(calls++, answers.length - 1)] as {
					ok: boolean;
					output: string;
				},
		};
		const restore = quiet();
		const outcome = publishPackage(
			pkg,
			deps as unknown as Parameters<typeof publishPackage>[1],
		).finally(restore);
		return { outcome, sleeps, calls: () => calls };
	}

	test('a transient failure is retried after 10 s and then published', async () => {
		const r = run([
			{ ok: false, output: PACKUMENT },
			{ ok: true, output: '' },
		]);
		expect(await r.outcome).toEqual({ published: true, failed: false });
		expect(r.calls()).toBe(2);
		expect(r.sleeps).toEqual([10_000]);
	});

	test('a transient failure that never clears fails after 3 attempts', async () => {
		const r = run([{ ok: false, output: PACKUMENT }]);
		expect(await r.outcome).toEqual({ published: false, failed: true });
		expect(r.calls()).toBe(3);
		expect(r.sleeps).toEqual([10_000, 30_000]);
	});

	test('a version found on the registry after a failure counts as published', async () => {
		const r = run([{ ok: false, output: PACKUMENT }], [false, true]);
		expect(await r.outcome).toEqual({ published: true, failed: false });
		expect(r.calls()).toBe(1);
	});

	test('E409 previously staged stays a skip, with no retry', async () => {
		const r = run([
			{ ok: false, output: 'E409 Cannot publish over previously staged' },
		]);
		expect(await r.outcome).toEqual({ published: false, failed: false });
		expect(r.calls()).toBe(1);
		expect(r.sleeps).toEqual([]);
	});

	test('a 403 is a failure with no retry', async () => {
		const r = run([{ ok: false, output: 'E403 Forbidden' }]);
		expect(await r.outcome).toEqual({ published: false, failed: true });
		expect(r.calls()).toBe(1);
	});
});
