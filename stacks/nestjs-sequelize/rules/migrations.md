---
paths:
  - "sequelize/**"
  - "migrations/**"
---

# Migrations — Sequelize

> Whether migrations run at deploy, and where the schema baseline lives, are questions the
> project answers in its `CLAUDE.md`; this rule assumes neither.

- **Written by hand, plain CommonJS.** `sequelize-cli migration:generate <name>` creates an
  **empty** file — there is no autogenerate. They stay outside `tsconfig` and the linter on purpose.
- **The `down` is mandatory and written by hand.** A no-op `down` is known debt, not a pattern to
  imitate; count them and say the number in `CLAUDE.md`.
- **The `up`/`down` pair is EXECUTED against the local database** before closing: apply, revert,
  reapply. Bootstrap an empty database, `sequelize-cli db:migrate`, `sequelize-cli db:migrate:undo`,
  reapply, and finish with the schema validation clean. What could not be run here **is declared**,
  with what has to happen at deploy.
- **Where does the schema baseline live?** If outside git (a bucket, a dump), two migrations may
  share a timestamp without conflict — alphabetical order resolves — and the number of pending
  migrations **is not answered by this repository**: the source is the `SequelizeMeta` table of the
  target database. Say so in `CLAUDE.md`.
- ⚠️ **Does the deploy run migrations?** Where it does not, a migration that enters the release
  branch is applied **only if someone ran the script by hand after that merge**. That fact belongs
  in `CLAUDE.md` and every migration gets a line in `docs/dev/deploy-required.md` — with what breaks
  if forgotten and the command that verifies it ran.
- **The migration ↔ deploy order is part of the proposal, not an operational detail.** Where the
  release branch deploys on push and tasks swap in a window, for some minutes old code talks to the
  new schema and, if the migration did not run, new code to the old schema. The change has to
  survive both halves — a new model attribute enters every implicit `SELECT` and breaks the first
  half.
- A `pending/` folder that the CLI does not read is a mechanism for a migration that must **not**
  ride with the current batch — if the project uses one, name it in `CLAUDE.md` so nobody mistakes
  it for forgetfulness.
