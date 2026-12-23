---
paths:
  - "src/**/*.ts"
---

# House style — observable in the code, not invented

Follow what already exists. Where the repository has two variants, the **direction** is marked
below. Write the counts of your own project beside their commands; the ones here are the shape.

## Language

The rule is in `CLAUDE.md` (header), because it applies beyond `src/` — a commit message too. Here
only what is code-specific: identifiers, file names, DTOs and table columns in English; the
language of the API documentation summaries and of business-rule comments is the project's docs
language.

## Comments

The conventions — a comment justifies rather than narrates, a negative claim is proven by
enumeration, a claim about another file pastes that file's line — are core, in
`.claude/rules/claims-in-code.md`, which loads on the same paths as this rule. They are not
repeated here: a rule stated twice is a rule that will disagree with itself.

Stack-specific: the API documentation `summary`/`description` and business-rule comments follow the
project's docs language, while identifiers stay English.

## Format and types

- The formatter decides (`prettier`); a binding discarded on purpose carries `_`.
- Where `no-explicit-any` is off, a new `any` at a boundary (a DTO, a service return) is a
  **decision**, not a convenience.
- `await` on everything that returns a Promise. **A dangling Promise swallows its failure**, and the
  linter may not catch it.

## Data and errors

- **Money is `DECIMAL`** in the database and never becomes a float on the way. Dates carry an
  explicit zone, and financial aggregation is cut in the **company's** zone.
- A service throws `HttpException`; the body is assembled by the global `HttpExceptionFilter`.
- Validation is a DTO with `class-validator`. With `whitelist: true` on the global `ValidationPipe`,
  **a field not declared in the DTO disappears silently** — declare it.
- Database access: prefer the module's `*.repository.ts` where one exists. Count the repositories
  against the files with static model access
  (`grep -rlE '\b[A-Z][A-Za-z]*\.(findOne|findAll|findByPk|findAndCountAll|bulkCreate|upsert|findOrCreate|create|update|destroy)\(' --include=*.ts src/ | grep -v /database/models/ | grep -v '\.spec\.ts' | wc -l`)
  and write both numbers in `CLAUDE.md`: the repository is the **direction**, not the exception to
  imitate.
- A best-effort effect (a chat event, a push, an e-mail) swallows its own failure and does **not**
  bring the main operation down — but it **logs**.
- An effect that merely **notifies** goes after the write; an effect that can **REFUSE** goes
  before it. The question is mechanical: *"if this external call threw right now, what would already
  have been written, and is that state worse than having done nothing?"*
- Personal data does not go to a log or an error message in clear — name the masking helpers
  (`maskEmail`/`maskPhone` or the project's equivalent) and where they live.

## Boot and layers

- Count the `forwardRef(` calls in `*.module.ts`
  (`grep -rhoE 'forwardRef\(' --include=*.module.ts src/ | wc -l`) and say the number in
  `CLAUDE.md` with its date: the injection graph is fragile, and **`tsc` does not catch a cycle** — a
  circular import type-checks and explodes at boot. If the task touches a `*.module.ts` or a service
  constructor, the pattern proving the boot survives is a module spec that **compiles the testing
  module** (`Test.createTestingModule({ imports: [TheModule] }).compile()`), not one that reads
  metadata.
- The route prefix is written **in each controller** when there is no `setGlobalPrefix`; a new
  route without it is born outside the API. Count the controllers with the prefix
  (`grep -rhoE "@Controller\('[^']*'\)" --include=*.controller.ts src/ | grep -vc <prefix>`) and
  name the deliberate exceptions.
- A third-party SDK stays confined in the infrastructure folder; authorization lives in the guards
  folder and nowhere else. **Whether anything enforces the two boundaries** is a fact for
  `CLAUDE.md` — where nothing does, the boundary is yours to check when moving code between folders.
