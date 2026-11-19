import { runWithContext } from '../context/current';
import { parseTraceparent } from '../trace/ids';
import { begin, type Started } from './begin';
import { Span, type SpanScope } from './scope';
import type { SpanOptions } from './span';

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
