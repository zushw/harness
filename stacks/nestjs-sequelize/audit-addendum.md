# Audit addendum — how to check the checklist items in NestJS + Sequelize

The core checklist (`checklist.md`) numbers the questions; this file says how each one is answered
in this stack, and carries the cases that produced the checks. Same numbering; no new items.

---

## Item 4 — Isolation boundary

A query is proven by the `where` it hands Sequelize. For every new query:

1. A case that spies the model's static method (`jest.spyOn(Model, 'findAll')`) and asserts the
   **whole** `where` with `toEqual` — `toMatchObject` passes with clauses added and missing.
2. A case with an **empty filter**, proving that "no filter" means *this company* and not *all*.
3. The confirming mutation deletes `companyId` **in the filter builder**, not in the caller.

> A real case: three read queries of a new ledger had every case passing through the
> controller, where the repository was a hand-written double. Deleting `companyId` from the filter
> builder left the whole suite green.

A service that mutates another company's resource refuses through the project's
`assertCanManage()`-style check (actor's company === target's company). Uniqueness of business data
is **per tenant**, never a global `unique`.

## Item 5 — Authorization

Where `RolesGuard` **fails closed** (a route without `@Roles`/`@Public` answers 403), the item is
not "find the open route" — it is confirming the declaration chosen is the **right** one, and that
the fitness test pinning undeclared routes at zero still holds:

```bash
grep -rn "@Public()" --include=*.controller.ts src/ | wc -l     # each is a deliberate open route
```

`@Public()` is the **only** legitimate way to declare an open route; before a fail-closed guard, an
open route was declared by omission — indistinguishable from forgetting. `@NoCompanyContext()` for
a route with no active membership. `User.isAdmin` is a global bypass **except** on routes with
`requireMembership: true` — is the bypass the desired behaviour on this route?

## Item 6 — Throttle on the public surface

Without an `APP_GUARD` throttler, a route with no explicit throttle decorator has **no ceiling**.
List the anonymous routes (sign-up, verification, password recovery, magic link, invitation
acceptance) and confirm each declares its limit, and that the API docs promise the 429.

## Item 7 — Contracts

- **7b · every `@ApiResponse` has a producer.** For each status documented on a new or changed
  route, name the line that produces it — a guard, an interceptor, the `ValidationPipe`, or the
  first `throw` in the handler's path. A decorator whose name suggests a refusal (`@CustomerRoute`)
  may only *opt in* a second token type and refuse nobody: open its file.
- **7c · CORS exposure.** A header promised to a browser client is in `exposedHeaders` of the CORS
  options, or the browser hides it from JavaScript with no error. A supertest assertion on
  `res.headers` proves the **sending**, never the **reading** — supertest is not a browser. The case
  sends `Origin` and asserts `access-control-expose-headers`. The native app does not pass through
  CORS, so the defect is invisible to half the consumers.
- **`whitelist: true` deletes silently.** Every field the client sends is declared in the DTO, or it
  vanishes with no error.
- **7d · validator removed.** Removing `@IsEmail()` turned an identifier into a `LIKE` pattern and a
  partial prefix found someone else's account. Walk the input to the `where`.

## Item 8 — Money and time zones

Money columns are `DataType.DECIMAL`; the only `DOUBLE` columns are physical measures. Count both:

```bash
grep -rhoE 'DataType\.DECIMAL' --include=*.ts src/application/database/models/ | wc -l
grep -rhoE 'DataType\.DOUBLE' --include=*.ts src/application/database/models/ | wc -l
```

Financial aggregation is cut in the company's zone; rounding is explicit where it happens.

## Item 9 — Persistence

- A write touching two tables runs in **one** `sequelize.transaction`; count the call sites to know
  the pattern exists.
- ⚠️ **`increment` on a nullable column adds nothing.** Sequelize emits `col = col + value`, and in
  SQL `NULL + value` is `NULL`. On a nullable column the first write is **creation**: it needs
  `COALESCE(col, 0) + value`, or the value never leaves null. The assertion that fails pins the SQL
  emitted, not the effect on a double. Counters can stay empty for ever
  with types, lint and the whole suite green; what caught it was observed proof against Postgres.
- An effect that notifies goes after the commit; one that can refuse goes before the write.

## Item 10 — Rolling deploy

A new attribute on a `sequelize-typescript` model enters every implicit `SELECT`: while the
migration is pending, old code with the new schema is fine and new code with the old schema throws
on every read. The order migration → deploy is part of the answer, and the line in
`docs/dev/deploy-required.md` says what breaks if reversed.

## Item 11 — Personal data and the timing oracle

`bcrypt` costs ~100 ms on purpose, so a route that answers "invalid credentials" identically in
words but skips the hash on "no such account" says in milliseconds what the string stopped saying.
List the branches of any route that answers identically on purpose and mark, per branch, whether it
`await`s something external (database, HTTP, the SMS gateway, S3, bcrypt) and the exact string it
returns. Use the project's `maskEmail`/`maskPhone` helpers in logs and errors.

## Item 12 — Module boot

If a `*.module.ts`, a `forwardRef` or a constructor changed: the graph was **executed**, not
type-checked. The proof is `Test.createTestingModule({ imports: [TheModule] }).compile()` in a spec,
or the dev server up with no injection error. A spec that only reads decorator metadata has stayed green
while the application did not boot on the integration branch.

## Item 17 — Migration

```bash
docker compose up -d postgres
<bootstrap an empty database>
npx sequelize-cli db:migrate
npx sequelize-cli db:migrate:undo
npx sequelize-cli db:migrate
<schema validation>
```

Paste the output of the four steps. A `down` that does not run is a finding, not a detail. What
could not run here is declared with what has to happen at deploy.

## Item 18 — Asynchronous

A new job goes to the live queue stack (BullMQ on Redis, for example), never to the one being
kept alive until it leaves. A best-effort effect swallows its own failure and logs. No dangling
Promise: `await` everything.

---

## End-to-end verification, with this stack's commands

| Change | Verification |
|---|---|
| HTTP route | the dev server + `curl` on the route with a real token of one company, and `/api/docs` reflecting the DTO |
| Authorization | two calls: an authorised role and an unauthorised one — a 200 where a 403 was due |
| Isolation boundary | the same route with company A's token against company B's resource → 403/404 |
| Pure computation | `npx jest <spec>` with a hand-built case, plus the mutation of item 16 |
| Wiring / module | the dev server up with no injection error, or the module's compile spec |
| Persistence / migration | the four steps above, output pasted |
| Worker / queue / scheduler | Redis up and the job's log firing for real |
| Socket / SSE | a client connected on the namespace and the payload observed field by field |
| E-mail / push / PDF | render to a file or a test recipient; never a real customer's contact |
| External integration | sandbox or fake when one exists; declare what was only mocked |
