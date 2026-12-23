---
paths:
  - "**/*.spec.ts"
---

# Test conventions — NestJS + Sequelize + Jest

The stack half of the testing rule. The generic half — the order (the case goes red first), the
doubles rules, what makes a test decorative, the gate by name — is `.claude/rules/testing.md` and
applies unchanged.

- **Where:** `tests/`, **mirroring the `src/` tree** — the spec of `src/<area>/<name>.service.ts`
  lives at `tests/<area>/<name>.service.spec.ts`. NestJS's default puts specs beside the
  file; the deviation is deliberate: `src/` holds production code only, and ratchets that sweep
  `src/` then watch production code only.
- **Imports use the `src/...` form**, never a relative path out of `tests/`. Jest's module mapper
  and TypeScript's `baseUrl` resolve both, and the relative one breaks when a file moves folders.
- ⚠️ **A spec that SWEEPS the disk does not compute paths from `__dirname`.** Use a helper
  (`tests/helpers/repo-paths.ts`) that finds the root by walking up to `package.json`. A folder move
  broke every spec that did the `..` arithmetic — and they only went red because each carried a
  discovery assertion.
- **A pure service is instantiated directly** (`new SomeService()`), with `jest.spyOn` on the
  model's static methods and `afterEach(() => jest.restoreAllMocks())`. NestJS's `TestingModule`
  only when the goal is the injection graph — and that is exactly where suites tend to stay red for
  a missing provider.
- **A fake does not lie about the model.** Faking a field that the global `defaultScope` removes has
  let a real bug through: if the scope removes it, the fake removes it too.
- **A query is proven by the `where` it hands Sequelize:** one case spying the model's static method
  and asserting the whole `where` with `toEqual` (never `toMatchObject`, which passes with clauses
  added and missing), plus one case with an empty filter proving that "no filter" means *this
  tenant*. A repository double between the case and the query proves the caller, not the query.
- **Arithmetic writes fix the SQL emitted.** `increment` on a nullable column emits
  `column = column + value`, and `NULL + value` is `NULL`: assert the `COALESCE(column, 0) + value`
  the query builder produces, not the effect on a double that already assumes zero.
- **Module boot is a spec that compiles the module** —
  `Test.createTestingModule({ imports: [TheModule] }).compile()` — because a spec that only reads
  decorator metadata stays green while the graph fails to resolve at runtime.
- **Only the test kinds possible without a database run in CI** — unit, module boot, fitness over
  metadata. Integration, e2e and the authorization matrix depend on Postgres; where the suite has no
  container, that is declared in `docs/test-strategy.md`, not worked around with a mock.
