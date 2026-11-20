import {
	attributesOf,
	EMPTY_ATTRIBUTES,
	mergeAttributes,
} from '../attributes/attributes';
import type { TelemetryContext } from '../context/current';
import { currentContext } from '../context/current';
import type { SpanKind } from '../model/signal';
import { installedTelemetry, type Telemetry } from '../telemetry/telemetry';
import {
	DETACHED_SPAN_CONTEXT,
	randomSpanId,
	randomTraceId,
	type SpanContext,
	type TraceId,
} from '../trace/ids';
import type { Span } from './scope';
import type { SpanBlock, SpanOptions } from './span';

/** A span that has started: where it runs, and how it ends. */
export interface Started<S extends Span> {
	readonly scope: S;
	/** Absent when nothing is installed: the span is detached. */
	readonly context: TelemetryContext | undefined;
	/** Emits the record, once the caller says the span is over. Never throws. */
	finish(): void;
}

export function begin<S extends Span>(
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
		context: { telemetry, span: context, scope, attributes: inherited },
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

export function record(scope: Span, failure: unknown): void {
	// Recording must never become the reason the caller's failure is lost,
	// so nothing in here may raise in its place.
	try {
		scope.fail(failure);
	} catch {
		scope.status = 'error';
	}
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

export function read<T>(
	optionsOrBlock: SpanOptions | SpanBlock<T>,
	maybeBlock: SpanBlock<T> | undefined,
): [SpanOptions, SpanBlock<T>] {
	return typeof optionsOrBlock === 'function'
		? [{}, optionsOrBlock]
		: [optionsOrBlock, maybeBlock as SpanBlock<T>];
}
