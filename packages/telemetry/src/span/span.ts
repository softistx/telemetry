import { runWithContext } from '../context/current';
import type { SpanKind } from '../model/signal';
import { parseTraceparent, type SpanContext } from '../trace/ids';
import { begin, read, record } from './begin';
import { Span, type SpanScope } from './scope';

export * from './handle';
export * from './sync';

export interface SpanOptions {
	/** Inherited by every log and span inside this one. */
	readonly attributes?: Readonly<Record<string, unknown>>;
	readonly kind?: SpanKind;
}

export type SpanBlock<T> = (scope: SpanScope) => T | Promise<T>;

export function span<T>(name: string, block: SpanBlock<T>): Promise<T>;
export function span<T>(
	name: string,
	options: SpanOptions,
	block: SpanBlock<T>,
): Promise<T>;

/**
 * ```ts
 * await span('charge', { attributes: { orderId } }, async (scope) => {
 *   scope.event('gateway.called');
 *   await payments.charge(card);
 * });
 * ```
 *
 * The block runs whether or not a telemetry is installed: a library that traces
 * must work inside an application that has never heard of this one. With none,
 * the scope carries a detached context and nothing is emitted.
 *
 * **It never swallows.** A failure marks the span and is rethrown, exactly as
 * it arrived; a span observes, it does not handle.
 */
export function span<T>(
	name: string,
	optionsOrBlock: SpanOptions | SpanBlock<T>,
	maybeBlock?: SpanBlock<T>,
): Promise<T> {
	const [options, block] = read(optionsOrBlock, maybeBlock);
	return open(name, options, block, undefined, 'internal');
}

export function continuing<T>(
	traceparent: string | null | undefined,
	name: string,
	block: SpanBlock<T>,
): Promise<T>;
export function continuing<T>(
	traceparent: string | null | undefined,
	name: string,
	options: SpanOptions,
	block: SpanBlock<T>,
): Promise<T>;

/**
 * The same, continuing a trace an inbound `traceparent` started.
 *
 * An unusable header is not an error: it starts a fresh trace, exactly as
 * `span` would. That matters because the header comes from a stranger.
 */
export function continuing<T>(
	traceparent: string | null | undefined,
	name: string,
	optionsOrBlock: SpanOptions | SpanBlock<T>,
	maybeBlock?: SpanBlock<T>,
): Promise<T> {
	const [options, block] = read(optionsOrBlock, maybeBlock);
	const remote = parseTraceparent(traceparent) ?? undefined;
	return open(name, options, block, remote, 'server');
}

async function open<T>(
	name: string,
	options: SpanOptions,
	block: SpanBlock<T>,
	remote: SpanContext | undefined,
	fallbackKind: SpanKind,
): Promise<T> {
	const started = begin(
		name,
		options,
		remote,
		fallbackKind,
		(context, n, kind, stackTraces) => new Span(context, n, kind, stackTraces),
	);
	const { scope, context } = started;

	if (context === undefined) return block(scope);

	try {
		return await runWithContext(context, () => block(scope));
	} catch (failure) {
		record(scope, failure);
		throw failure;
	} finally {
		started.finish();
	}
}
