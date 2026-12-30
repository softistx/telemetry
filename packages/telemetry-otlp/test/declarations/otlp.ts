// A consumer's exported OTLP exporter, named through the package's entry under
// `bundler` and `nodenext`.
import { otlpExporter } from '@softistx/telemetry-otlp';

export const exporter = otlpExporter({ endpoint: 'http://localhost:4318' });
