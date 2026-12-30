// A consumer's exported winston bridge, named through the package's entry
// under `bundler` and `nodenext`.
import {
	telemetryFormat,
	telemetryTransport,
	winstonExporter,
} from '@softistx/telemetry-logging';
import winston from 'winston';

export const format = telemetryFormat();

export const transport = telemetryTransport({ source: 'app' });

export const logger = winston.createLogger({ format });

export const exporter = winstonExporter({ logger });
