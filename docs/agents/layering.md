# Layering

## Layering

```
@softistx/telemetry            (no internal dependency, no runtime dependency)
   ├─ @softistx/telemetry-otlp
   ├─ @softistx/telemetry-hono
   ├─ @softistx/telemetry-httpyz
   ├─ @softistx/telemetry-mongo
   └─ @softistx/telemetry-logging
```

**There are no cycles and there must not be one.** An integration lists the core
as a `workspace:^` devDependency and imports it by its published name; there is
no tsconfig `paths` to it and no relative import into it. **One integration never
imports another**, and that — not "never share code" — is what the duplication
table is about: something two integrations both need may move into the core when
it is genuinely a telemetry concern, and is otherwise kept twice with a row in
that table saying so.

**The core is a required peer of each integration, not a dependency**
(softistx/telemetry#57): one copy, and therefore one `AsyncLocalStorage`. Two
copies make `currentSpan()` answer `undefined` inside a span, with no error. The
range is open within 0.x (`>=0.5.1 <1.0.0`), so a core minor does not force a
release of every integration; `scripts/core-peer.spec.ts` holds it. Raise the
floor when an integration needs a newer core, and give that integration a
changeset. A breaking change of the core's contract closes the range. The
changesets option `onlyUpdatePeerDependentsWhenOutOfRange` keeps an in-range
core release from bumping every integration to a major.

- **The core's `dependencies` is empty and stays empty**, and so is its
  `devDependencies` apart from `@types/bun`. [Standard
  Schema](https://standardschema.dev) is a contract of types with no runtime, so
  it is **declared in the source** (`src/logger/standard-schema.ts`), the way
  `@softistx/httpyz` declares it, rather than depended on. Anything that would need a
  real dependency is an integration package, not the core.
- **An integration's host is an *optional* peer** — `hono`, `@softistx/httpyz`,
  `mongodb`, `winston` — pinned exactly as a devDependency so the specs run
  against a known version. A **required** peer on a package a consumer did not
  ask for fails their install; `verify:artifacts` rejects a required peer that is
  on no registry at all.
- **Another collector or another host is another package.** Do not grow
  `@softistx/telemetry-otlp` a second protocol.
- Metrics are not here yet. They belong on this pipeline as a third `Signal`
  variant, and nothing in the model or in the `Exporter` contract has to change
  to admit them — which is why the discriminator is the field `type`, with the
  values `"log"` and `"span"`, and not a class name.
