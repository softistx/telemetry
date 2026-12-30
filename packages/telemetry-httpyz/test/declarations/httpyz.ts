// A consumer's exported middleware, named through the package's entry under
// `bundler` and `nodenext`.
import { tracing } from '@softistx/telemetry-httpyz';

export const middleware = tracing();
