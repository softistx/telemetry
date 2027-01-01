# Tests

## Tests

- **Specs are `*.spec.ts`, next to the code they test**, run by `bun test src`.
- **`typecheck` is `bun check --no-script`** (Bun's own TypeScript; `typescript`
  stays for editors and `emit.ts`). `bun run lint:promises`, part of `lint` and
  of CI, fails a promise nobody awaits.
- **Type tests are `test/types/*.ts`**, checked by the package's `typecheck` and
  never run. A call that must not compile carries `// @ts-expect-error`; if it
  compiles, the check fails on the unused directive. A public function that can refuse
  an argument needs one.
- **`@softistx/telemetry-mongo`'s specs run against a real mongod**, started by
  `mongodb-memory-server-core`, version pinned in `test/server.ts` and the
  binary cached by CI in `.cache/mongodb`. Retention is a TTL index, and nothing
  fake answers how Mongo refuses to redefine an index with different options.
- **The invariants above are what the specs are for.** The ones that a green
  build does not give you, and that must each have a spec:
  a span surviving many `await`s; two sibling tasks that cannot see each other's
  span; the absence of a context outside any span; every `traceparent` rejection
  rule, one case each; a sampling decision taken at the root and inherited down
  and over the wire; a log of an unsampled trace still coming out, with its
  `traceId`; a flush at `batch`, a flush at `linger`, and order preserved; an
  exporter that throws not stopping the others; `post()` after `close()` not
  throwing; `close()` returning within `drainTimeout` against an exporter that
  never answers; an exception rethrown with the span marked `error`.
- **A propagation change needs a spec that asserts on the second span's
  `parentSpanId`.** Round-tripping a header is not evidence the chain links.
