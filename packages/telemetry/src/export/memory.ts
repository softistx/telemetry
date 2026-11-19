import type { LogRecord, Resource, Signal, SpanRecord } from '../model/signal';
import type { Exporter } from './exporter';

export interface MemoryExporter extends Exporter {
	/** Every span received, in the order received. */
	readonly spans: readonly SpanRecord[];
	/** Every log received, in the order received. */
	readonly logs: readonly LogRecord[];
	/** Forgets what was received. */
	clear(): void;
	/**
	 * Resolves at once: this exporter keeps nothing back. To wait for the
	 * pipeline in front of it, `await telemetry.flush()`.
	 */
	flush(): Promise<void>;
}

/**
 * Keeps what it receives, for a test to read.
 *
 * ```ts
 * const memory = memoryExporter();
 * const telemetry = createTelemetry('checkout', { exporters: [memory] });
 * await withTelemetry(telemetry, () => span('charge', async () => {}));
 * await telemetry.flush();
 * expect(memory.spans.map((s) => s.name)).toEqual(['charge']);
 * ```
 *
 * `spans` and `logs` are live views: they grow as batches arrive.
 */
export function memoryExporter(): MemoryExporter {
	const spans: SpanRecord[] = [];
	const logs: LogRecord[] = [];

	return {
		spans,
		logs,
		export(_resource: Resource, batch: readonly Signal[]): void {
			for (const signal of batch) {
				if (signal.type === 'span') spans.push(signal);
				else logs.push(signal);
			}
		},
		clear(): void {
			spans.length = 0;
			logs.length = 0;
		},
		flush: () => Promise.resolve(),
	};
}
