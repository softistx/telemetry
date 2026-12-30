// A consumer's exported middleware, named through the package's entry under
// `bundler` and `nodenext`.
import { telemetry } from '@softistx/telemetry-hono';

export const middleware = telemetry({ service: 'app' });

export const owned = () => middleware.telemetry;
