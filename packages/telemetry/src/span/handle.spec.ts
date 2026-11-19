import { afterEach, describe, expect, test } from 'bun:test';
import { currentSpan, withTelemetry } from '../context/current';
import { memoryExporter } from '../export/memory';
import { createTelemetry, uninstallTelemetry } from '../telemetry/telemetry';
import { renderTraceparent } from '../trace/ids';
import { neverSample } from '../trace/sampler';
import { span, spanSync, startSpan } from './span';

afterEach(() => uninstallTelemetry());

function setup(options: Parameters<typeof createTelemetry>[1] = {}) {
	const memory = memoryExporter();
	const telemetry = createTelemetry('graphql', {
		...options,
		exporters: [memory],
	});
	return { memory, telemetry };
}

describe('startSpan', () => {
	test('emits on end only, after the block that opened it is gone', async () => {
		const { memory, telemetry } = setup();
		const handle = withTelemetry(telemetry, () =>
			startSpan('subscription', { attributes: { field: 'tick' } }),
		);
		await telemetry.flush();
		expect(memory.spans).toHaveLength(0);

		await new Promise((r) => setTimeout(r, 5));
		handle.attribute('items', 3);
		handle.end();
		await telemetry.flush();

		expect(memory.spans).toHaveLength(1);
		const [record] = memory.spans;
		expect(record?.name).toBe('subscription');
		expect(record?.kind).toBe('internal');
		expect(record?.attributes).toMatchObject({ field: 'tick', items: 3 });
		expect(
			(record?.endedAt ?? 0) - (record?.startedAt ?? 0),
		).toBeGreaterThanOrEqual(4);
	});

	test('end is idempotent: one record, the first end wins', async () => {
		const { memory, telemetry } = setup();
		const handle = withTelemetry(telemetry, () => startSpan('s'));
		handle.end();
		handle.status = 'error';
		handle.end();
		await telemetry.flush();
		expect(memory.spans).toHaveLength(1);
		expect(memory.spans[0]?.status).toBe('ok');
	});

	test('run makes it current, and spans inside are its children', async () => {
		const { memory, telemetry } = setup();
		await withTelemetry(telemetry, async () => {
			const handle = startSpan('stream');
			expect(currentSpan()).toBeUndefined();
			const inside = handle.run(() => currentSpan());
			expect(inside?.spanId).toBe(handle.spanId);
			await handle.run(() => span('step', async () => {}));
			handle.end();
		});
		await telemetry.flush();
		const stream = memory.spans.find((s) => s.name === 'stream');
		const step = memory.spans.find((s) => s.name === 'step');
		expect(step?.parent).toBe(stream?.context.spanId);
		expect(step?.context.traceId).toBe(stream?.context.traceId);
	});

	test('run returns what fn returns and lets what it throws through', () => {
		const { telemetry } = setup();
		const handle = withTelemetry(telemetry, () => startSpan('s'));
		expect(handle.run(() => 7)).toBe(7);
		expect(() =>
			handle.run(() => {
				throw new Error('boom');
			}),
		).toThrow('boom');
	});

	test('fail keeps the first failure', async () => {
		const { memory, telemetry } = setup();
		const handle = withTelemetry(telemetry, () => startSpan('s'));
		handle.fail(new TypeError('first'));
		handle.fail(new RangeError('second'));
		handle.end();
		await telemetry.flush();
		expect(memory.spans[0]?.status).toBe('error');
		expect(memory.spans[0]?.error?.type).toBe('TypeError');
	});

	test('traceparent continues the remote trace as a server span, and beats an ambient span', async () => {
		const { memory, telemetry } = setup();
		const remote = setup().telemetry;
		const header = await withTelemetry(remote, async () => {
			const h = startSpan('upstream');
			const value = renderTraceparent(h.context);
			h.end();
			return value;
		});

		await withTelemetry(telemetry, () =>
			span('ambient', async () => {
				const handle = startSpan('inbound', { traceparent: header });
				handle.end();
			}),
		);
		await telemetry.flush();
		const inbound = memory.spans.find((s) => s.name === 'inbound');
		const ambient = memory.spans.find((s) => s.name === 'ambient');
		expect(inbound?.kind).toBe('server');
		expect(inbound?.context.traceId).toBe(header.split('-')[1] as never);
		expect(inbound?.parent).toBe(header.split('-')[2] as never);
		expect(inbound?.context.traceId).not.toBe(ambient?.context.traceId);
	});

	test('a null or unusable traceparent falls back to the ambient span', async () => {
		const { memory, telemetry } = setup();
		await withTelemetry(telemetry, () =>
			span('ambient', async () => {
				startSpan('a', { traceparent: null }).end();
				startSpan('b', { traceparent: 'garbage' }).end();
			}),
		);
		await telemetry.flush();
		const ambient = memory.spans.find((s) => s.name === 'ambient');
		for (const name of ['a', 'b']) {
			const found = memory.spans.find((s) => s.name === name);
			expect(found?.parent).toBe(ambient?.context.spanId);
		}
	});

	test('with no telemetry it is detached: nothing emitted, nothing thrown', () => {
		const handle = startSpan('s');
		handle.attribute('a', 1);
		expect(handle.run(() => 1)).toBe(1);
		expect(() => {
			handle.end();
			handle.end();
		}).not.toThrow();
	});

	test('an unsampled trace emits nothing', async () => {
		const { memory, telemetry } = setup({ sampler: neverSample });
		withTelemetry(telemetry, () => startSpan('s')).end();
		await telemetry.flush();
		expect(memory.spans).toHaveLength(0);
	});

	test('end never throws, even when the telemetry is closed', async () => {
		const { telemetry } = setup();
		const handle = withTelemetry(telemetry, () => startSpan('s'));
		await telemetry.close();
		expect(() => handle.end()).not.toThrow();
	});
});

describe('spanSync', () => {
	test('a sync block stays sync, and is emitted', async () => {
		const { memory, telemetry } = setup();
		const value = withTelemetry(telemetry, () =>
			spanSync('Query.user', { attributes: { type: 'User' } }, (scope) => {
				scope.attribute('field', 'name');
				return 'ada';
			}),
		);
		expect(value).toBe('ada');
		await telemetry.flush();
		expect(memory.spans[0]?.name).toBe('Query.user');
		expect(memory.spans[0]?.attributes).toMatchObject({
			type: 'User',
			field: 'name',
		});
	});

	test('the span is current inside, and a parent of nested spanSync', async () => {
		const { memory, telemetry } = setup();
		withTelemetry(telemetry, () =>
			spanSync('outer', {}, () => spanSync('inner', {}, () => 1)),
		);
		await telemetry.flush();
		const outer = memory.spans.find((s) => s.name === 'outer');
		const inner = memory.spans.find((s) => s.name === 'inner');
		expect(inner?.parent).toBe(outer?.context.spanId);
	});

	test('a throw marks the span and is rethrown as it arrived', async () => {
		const { memory, telemetry } = setup();
		const failure = new Error('nope');
		let caught: unknown;
		try {
			withTelemetry(telemetry, () =>
				spanSync('s', {}, () => {
					throw failure;
				}),
			);
		} catch (e) {
			caught = e;
		}
		expect(caught).toBe(failure);
		await telemetry.flush();
		expect(memory.spans[0]?.status).toBe('error');
		expect(memory.spans[0]?.error?.message).toBe('nope');
	});

	test('a promise result keeps the span open until it settles', async () => {
		const { memory, telemetry } = setup();
		const promise = withTelemetry(telemetry, () =>
			spanSync('s', {}, async () => {
				await new Promise((r) => setTimeout(r, 5));
				return 5;
			}),
		);
		await telemetry.flush();
		expect(memory.spans).toHaveLength(0);
		expect(await promise).toBe(5);
		await telemetry.flush();
		expect(memory.spans).toHaveLength(1);
	});

	test('a rejected thenable marks the span and rejects the same way', async () => {
		const { memory, telemetry } = setup();
		const failure = new Error('later');
		const promise = withTelemetry(telemetry, () =>
			spanSync('s', {}, () => Promise.reject(failure)),
		);
		await expect(promise).rejects.toBe(failure);
		await telemetry.flush();
		expect(memory.spans[0]?.status).toBe('error');
	});

	test('accepts the two-argument form, and runs bare with no telemetry', () => {
		expect(spanSync('s', () => 1)).toBe(1);
		expect(spanSync('s', {}, (scope) => scope.spanId.length)).toBe(16);
	});
});
