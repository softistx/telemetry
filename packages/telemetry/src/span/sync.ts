import { runWithContext } from '../context/current';
import { begin, read, record } from './begin';
import { Span, type SpanScope } from './scope';
import type { SpanOptions } from './span';

export function spanSync<T>(name: string, block: (scope: SpanScope) => T): T;
export function spanSync<T>(
	name: string,
	options: SpanOptions,
	block: (scope: SpanScope) => T,
): T;

/**
 * `span` for a function that is not async: the span opens, the block runs, and
 * the result comes back **as it is**, so a per-field resolver stays a plain
 * function. If the block returns a thenable the span stays open until it
 * settles, then ends, and the thenable's outcome is passed on. A throw marks
 * the span and is rethrown. Same no-op rule as `span`: with no telemetry the
 * block runs and nothing is emitted.
 */
export function spanSync<T>(
	name: string,
	optionsOrBlock: SpanOptions | ((scope: SpanScope) => T),
	maybeBlock?: (scope: SpanScope) => T,
): T {
	const [options, block] = read(optionsOrBlock, maybeBlock);
	const started = begin(
		name,
		options,
		undefined,
		'internal',
		(context, n, kind, stackTraces) => new Span(context, n, kind, stackTraces),
	);
	const { scope, context } = started;

	if (context === undefined) return block(scope) as T;

	let result: T;
	try {
		result = runWithContext(context, () => block(scope)) as T;
	} catch (failure) {
		record(scope, failure);
		started.finish();
		throw failure;
	}

	if (isThenable(result)) {
		return result.then(
			(value: unknown) => {
				started.finish();
				return value;
			},
			(failure: unknown) => {
				record(scope, failure);
				started.finish();
				throw failure;
			},
		) as T;
	}

	started.finish();
	return result;
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
	return (
		(typeof value === 'object' || typeof value === 'function') &&
		value !== null &&
		typeof (value as { then?: unknown }).then === 'function'
	);
}
