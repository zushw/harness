# Stack pack — NestJS + Sequelize + PostgreSQL + Jest

Knowledge about this stack, kept out of the core so
the core knows no framework. **Off by default.** A project on this stack installs it; a project on
another stack writes its own pack in the same shape, and this one is the worked example.

## What it adds

| File | Lands at | What it is |
|---|---|---|
| `rules/house-style.md` | `.claude/rules/` | comments, format, data and error handling, boot and layers — loads on `src/**/*.ts` |
| `rules/testing-nestjs.md` | `.claude/rules/` | where specs live, how a service is instantiated, what a fake of a model respects — loads on `**/*.spec.ts` |
| `rules/migrations.md` | `.claude/rules/` | hand-written migrations, the mandatory `down`, the local up/down/up proof — loads on `sequelize/**` |
| `rules/operational-scripts.md` | `.claude/rules/` | scripts that ship in the image and run against production — loads on `scripts/**` |
| `audit-addendum.md` | `.claude/skills/phase-4-audit/references/` | how to check the audit checklist items in this stack, with the cases that produced the checks |
| `docs-check.ext.nestjs.mjs` | `tools/` | the gate extension: routes from `@Controller`, migrations from `sequelize/`, `configService.get` as an env read, and `*.module.ts` as a hop stop |
| `service-map.example.md` | (read, not copied) | the shape of the service map the `cross-service-impact` skill asks the project to fill |
| `harness.config.patch.json` | merged into `tools/harness.config.json` | the extension, the package manager, the test patterns, the route prefixes, the floors |

The install order is in `harness.manifest.json` → `packs.nestjs-sequelize`.

## How to write a pack for another stack

Four kinds of file, none mandatory:

1. **Rules with `paths:`** — what an agent must know when touching a file of that kind, and only
   that. Loaded by path (natively on read, by `tools/hook-rule-by-path.mjs` on shell edits). Write
   them from the code of a real project, not from the framework's documentation: the harness's
   writing rule says a document that restates what the code shows is a cache that ages.
2. **An audit addendum** — for each item of `references/checklist.md` whose *how* depends on the stack, the command
   or the test shape that answers it. Keep the numbering of the core; do not add items.
3. **A gate extension** — an ES module whose default export receives the checker's api and returns
   any of `checks`, `deadIdentifierFamilies`, `envReadPatterns`, `importHopStop`. Read
   `docs-check.ext.nestjs.mjs`: it is short, and every inventory has a floor so a sweep that finds
   nothing does not pass green.
4. **A config patch** — the keys of `tools/harness.config.json` the pack needs: `extensions`,
   `packageManager`, `tests.filePatterns`, `tests.runner`, its own namespace (`nestjs` here) and the
   floors of its inventories, **shipped at `0`**.

⚠️ **Why the floors arrive disabled, and what to raise them to.** A floor is calibrated against a
real inventory, and a pack is installed into a project that has none: the day the pack lands there
may be three routes and no migration. This pack once shipped `routes: 50`, which was too high for
day one — `install-smoke` had to zero it to install at all, so the smoke run was proving a
configuration nobody receives — and far too low to guard a grown application. Set
`routes` to about two thirds of the route decorators counted
(`grep -rhoE "@(Get|Post|Put|Patch|Delete)\(" --include=*.controller.ts src/ | wc -l`), which is
the ratio to copy: roughly two thirds of the real count, loose enough to survive deleting a
controller and tight enough that a broken sweep cannot pass green. Raise each floor the day its
inventory is real, with the number in the commit body; every run meanwhile prints which sweeps are
unguarded.

Name the pack `<framework>-<orm>` or `<language>-<framework>`, and give it a README like this one.
