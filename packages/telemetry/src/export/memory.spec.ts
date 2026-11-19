import { afterEach, describe, expect, test } from 'bun:test';
import { withTelemetry } from '../context/current';
import { createLogger } from '../logger/logger';
import { span } from '../span/span';
import { createTelemetry, uninstallTelemetry } from '../telemetry/telemetry';
import { memoryExporter } from './memory';

afterEach(() => uninstallTelemetry());

describe('memoryExporter', () => {
	test('splits spans and logs, in order, after a flush', async () => {
		const memory = memoryExporter();
		const telemetry = createTelemetry('checkout', { exporters: [memory] });

		await withTelemetry(telemetry, async () => {
			await span('one', async () => {
				createLogger('Src').info('hello');
			});
			await span('two', async () => {});
		});
		expect(memory.spans).toHaveLength(0);
		await telemetry.flush();

		expect(memory.spans.map((s) => s.name)).toEqual(['one', 'two']);
		expect(memory.logs.map((l) => l.name)).toEqual(['hello']);
		await telemetry.close();
	});

	test('clear forgets, flush resolves, the views stay live', async () => {
		const memory = memoryExporter();
		const view = memory.spans;
		const telemetry = createTelemetry('checkout', { exporters: [memory] });
		await withTelemetry(telemetry, () => span('one', async () => {}));
		await telemetry.flush();
		expect(view).toHaveLength(1);

		memory.clear();
		expect(view).toHaveLength(0);
		expect(memory.logs).toHaveLength(0);
		await memory.flush();
		await telemetry.close();
	});
});
