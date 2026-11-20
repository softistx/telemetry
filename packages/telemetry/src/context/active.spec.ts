import { afterEach, describe, expect, test } from 'bun:test';
import type { Exporter } from '../export/exporter';
import type { Signal, SpanRecord } from '../model/signal';
import { startSpan } from '../span/handle';
import { span } from '../span/span';
import { createTelemetry, uninstallTelemetry } from '../telemetry/telemetry';
import { neverSample } from '../trace/sampler';
import { activeSpan, withTelemetry } from './current';

afterEach(() => uninstallTelemetry());

function collecting(options: Parameters<typeof createTelemetry>[1] = {}) {
	const signals: Signal[] = [];
	const exporter: Exporter = {
		export(_resource, batch) {
			signals.push(...batch);
		},
	};
	const telemetry = createTelemetry('lib', {
		...options,
		exporters: [exporter],
		batch: 1,
	});
	const spans = async () => {
		await telemetry.close();
		return signals.filter((s): s is SpanRecord => s.type === 'span');
	};
	return { telemetry, spans };
}

describe('activeSpan', () => {
	test('is undefined with no span open, and optional chaining is a no-op', () => {
		expect(activeSpan()).toBeUndefined();
		activeSpan()?.attributes({ a: 1 });
		activeSpan()?.fail(new Error('x'));
	});

	test('sets attributes on the span the host opened', async () => {
		const { telemetry, spans } = collecting();
		await withTelemetry(telemetry, () =>
			span('host', async () => {
				await Bun.sleep(0);
				activeSpan()?.attributes({ 'graphql.operation.name': 'Q', n: 2 });
				activeSpan()?.attribute('graphql.operation.type', 'query');
			}),
		);
		const [host] = await spans();
		expect(host?.attributes).toMatchObject({
			'graphql.operation.name': 'Q',
			n: 2,
			'graphql.operation.type': 'query',
		});
	});

	test('records an exception on the host span', async () => {
		const { telemetry, spans } = collecting();
		await withTelemetry(telemetry, () =>
			span('host', () => {
				activeSpan()?.fail(new TypeError('masked'));
			}),
		);
		const [host] = await spans();
		expect(host?.status).toBe('error');
		expect(host?.error?.type).toBe('TypeError');
	});

	test('annotates the innermost span, not its parent', async () => {
		const { telemetry, spans } = collecting();
		await withTelemetry(telemetry, () =>
			span('outer', () =>
				span('inner', () => {
					activeSpan()?.attribute('where', 'inner');
				}),
			),
		);
		const records = await spans();
		expect(records.find((r) => r.name === 'inner')?.attributes['where']).toBe(
			'inner',
		);
		expect(records.find((r) => r.name === 'outer')?.attributes['where']).toBe(
			undefined,
		);
	});

	test('works inside a handle run', async () => {
		const { telemetry, spans } = collecting();
		await withTelemetry(telemetry, async () => {
			const handle = startSpan('stream');
			handle.run(() => activeSpan()?.attribute('seen', true));
			handle.end();
		});
		const [record] = await spans();
		expect(record?.attributes['seen']).toBe(true);
	});

	test('is undefined in a span that is not recording (unsampled)', async () => {
		const { telemetry, spans } = collecting({ sampler: neverSample });
		let seen: unknown = 'unset';
		await withTelemetry(telemetry, () =>
			span('host', () => {
				seen = activeSpan();
			}),
		);
		expect(seen).toBeUndefined();
		expect(await spans()).toHaveLength(0);
	});

	test('is undefined in a detached span (nothing installed)', async () => {
		let seen: unknown = 'unset';
		await span('host', () => {
			seen = activeSpan();
		});
		expect(seen).toBeUndefined();
	});
});
