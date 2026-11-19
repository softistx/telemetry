import {
	attributesOf,
	EMPTY_ATTRIBUTES,
	mergeAttributes,
} from '../attributes/attributes';
import {
	currentContext,
	runWithContext,
	type TelemetryContext,
} from '../context/current';
import type { SpanKind } from '../model/signal';
import { installedTelemetry, type Telemetry } from '../telemetry/telemetry';
import {
	DETACHED_SPAN_CONTEXT,
	parseTraceparent,
	randomSpanId,
	randomTraceId,
	type SpanContext,
	type TraceId,
} from '../trace/ids';
import { Span, type SpanScope } from './scope';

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

/** A span that has started: where it runs, and how it ends. */
interface Started<S extends Span> {
	readonly scope: S;
	/** Absent when nothing is installed: the span is detached. */
	readonly context: TelemetryContext | undefined;
	/** Emits the record, once the caller says the span is over. Never throws. */
	finish(): void;
}

function begin<S extends Span>(
	name: string,
	options: SpanOptions,
	remote: SpanContext | undefined,
	fallbackKind: SpanKind,
	create: (
		context: SpanContext,
		name: string,
		kind: SpanKind,
		stackTraces: boolean | undefined,
	) => S,
): Started<S> {
	const parent = currentContext();
	const telemetry = parent?.telemetry ?? installedTelemetry();
	const kind = options.kind ?? fallbackKind;

	if (telemetry === undefined) {
		return {
			scope: create(DETACHED_SPAN_CONTEXT, name, kind, undefined),
			context: undefined,
			finish: () => {},
		};
	}

	// A remote parent wins over an ambient one: the caller's trace is the trace.
	const parentSpan = remote ?? parent?.span;
	const traceId = parentSpan?.traceId ?? randomTraceId();
	const context: SpanContext = {
		traceId,
		spanId: randomSpanId(),
		// Asked once, by the root. Below one, the answer is inherited, which is
		// what keeps a trace whole instead of missing its middle.
		sampled: parentSpan?.sampled ?? decide(telemetry, traceId),
		remote: false,
	};

	const inherited = mergeAttributes(
		parent?.attributes ?? EMPTY_ATTRIBUTES,
		attributesOf(options.attributes),
	);
	const scope = create(context, name, kind, telemetry.stackTraces);
	const startedAt = Date.now();

	return {
		scope,
		context: { telemetry, span: context, attributes: inherited },
		finish() {
			if (!context.sampled) return;
			try {
				telemetry.emit(
					scope.record(startedAt, Date.now(), parentSpan?.spanId, inherited),
				);
			} catch {
				// Ending a span is not allowed to fail the work it observed.
			}
		},
	};
}

function record(scope: Span, failure: unknown): void {
	// Recording must never become the reason the caller's failure is lost,
	// so nothing in here may raise in its place.
	try {
		scope.fail(failure);
	} catch {
		scope.status = 'error';
	}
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

export interface StartSpanOptions extends SpanOptions {
	/**
	 * An inbound `traceparent`, as `continuing` takes it: a usable one continues
	 * that trace (and wins over an ambient span), an unusable one or `null`
	 * starts from the ambient span, or a fresh trace. Kind is `server` when it
	 * is given and `internal` otherwise, unless `kind` says.
	 */
	readonly traceparent?: string | null;
}

/** A span that outlives the block that opened it. */
export interface SpanHandle extends SpanScope {
	/**
	 * Ends the span and emits it. Idempotent: the first call wins, later ones
	 * do nothing. Never throws.
	 */
	end(): void;
	/**
	 * Runs `fn` with this span current, so spans and logs written inside are
	 * its children, wherever and whenever `fn` runs. Returns what `fn` returns
	 * and lets what it throws through; it neither records a failure nor ends
	 * the span.
	 */
	run<T>(fn: () => T): T;
}

class Handle extends Span implements SpanHandle {
	private ended = false;
	private started: Started<Handle> | undefined;

	bind(started: Started<Handle>): void {
		this.started = started;
	}

	end(): void {
		if (this.ended) return;
		this.ended = true;
		try {
			this.started?.finish();
		} catch {
			// finish never throws; this keeps the promise if that changes.
		}
	}

	run<T>(fn: () => T): T {
		const context = this.started?.context;
		return context === undefined ? fn() : runWithContext(context, fn);
	}
}

/**
 * ```ts
 * const operation = startSpan('subscription', { attributes: { field } });
 * operation.run(() => pipeline.start());
 * signal.addEventListener('abort', () => operation.end());
 * ```
 *
 * For work whose end is not the end of a block: a stream, a WebSocket
 * operation. Nothing is emitted until `end()`; a handle never ended emits
 * nothing, so end it from every path that finishes the work. It does not make
 * itself current: use `run` for the code that should see it as its parent.
 */
export function startSpan(
	name: string,
	options: StartSpanOptions = {},
): SpanHandle {
	const remote =
		options.traceparent === undefined || options.traceparent === null
			? undefined
			: (parseTraceparent(options.traceparent) ?? undefined);
	const started = begin(
		name,
		options,
		remote,
		options.traceparent == null ? 'internal' : 'server',
		(context, n, kind, stackTraces) =>
			new Handle(context, n, kind, stackTraces),
	);
	started.scope.bind(started);
	return started.scope;
}

function read<T>(
	optionsOrBlock: SpanOptions | SpanBlock<T>,
	maybeBlock: SpanBlock<T> | undefined,
): [SpanOptions, SpanBlock<T>] {
	return typeof optionsOrBlock === 'function'
		? [{}, optionsOrBlock]
		: [optionsOrBlock, maybeBlock as SpanBlock<T>];
}

/**
 * A sampler is written by whoever uses this library, so it can throw. Opening a
 * span is not allowed to fail because of it: an unsampled trace loses a
 * dashboard, a thrown sampler loses a request.
 */
function decide(telemetry: Telemetry, traceId: TraceId): boolean {
	try {
		return telemetry.sampler.sample(traceId);
	} catch {
		return false;
	}
}
