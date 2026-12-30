// What an app exports from the core, behind inferred types: a consumer's
// declaration build must name each one through `@softistx/telemetry` alone,
// under `bundler` and under `nodenext`.
import {
	consoleExporter,
	createLogger,
	createTelemetry,
	currentSpan,
	ratioSampler,
	type SpanScope,
	span,
} from '@softistx/telemetry';

export const telemetry = createTelemetry('app', {
	exporters: [consoleExporter()],
	sampler: ratioSampler(0.5),
});

export const log = createLogger('app');

export const active = () => currentSpan();

export const rename = (scope: SpanScope) => scope.name;

export const traced = () => span('work', (scope) => scope);
