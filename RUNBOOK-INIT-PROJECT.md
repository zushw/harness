# Runbook — install the harness into a project

Copy by hand, following `harness.manifest.json`. An installer may exist later; until then this is
the procedure, and `scripts/install-smoke.mjs` performs the manifest these steps follow into a throwaway repository,
so read it when a step is unclear. Time: 30–60 minutes, most of it writing the two `CLAUDE.md`
sections nobody can write for you.

## Prerequisites

- [ ] Node ≥ 20 and git on the machine. `gh` authenticated if you want the merge guard to verify a
      pull request's base (without it, the guard denies every `gh pr merge` — which is the safe side).
- [ ] The destination repository cloned, working tree clean, on the branch you use for work.
- [ ] Decided: which branch is **integration** (where work is born, where PRs point) and which is
      **release** (whose push may deploy). Typical: `develop` and `main`.
- [ ] Decided: the stack packs, if any (`stacks/`), one per language of the project (§6).
- [ ] A `README.md` at the root of the destination: the documentation map declares it, and the gate
      is red while it is missing.

## 1. The law — copied as it is

From this repository into the destination (paths in `harness.manifest.json` → `core.law.copy`):

```bash
H=<path to this repository>; cd <destination>
mkdir -p .claude .githooks tools templates .github/workflows
cp -r "$H/.claude/rules" "$H/.claude/skills" "$H/.claude/agents" .claude/
cp "$H/.claude/settings.json" .claude/
cp "$H"/tools/*.mjs "$H/tools/prices.json" tools/
cp "$H/.githooks/pre-push" .githooks/
cp -r "$H/boilerplate/templates/." templates/
cp "$H/boilerplate/.github/workflows/docs-check.yml" .github/workflows/
```

Then turn the `pre-push` hook on. It refuses a push that writes the release branch, whoever typed it
(`git push --no-verify` is the human's way through), and it is set **per clone**:

```bash
git config core.hooksPath .githooks
git add .githooks && git update-index --chmod=+x .githooks/pre-push
```

A project that already sets `core.hooksPath` (another hook manager) keeps its own and calls
`node tools/git-pre-push.mjs` from its `pre-push`.

These files update when the harness updates. Do not edit them in the destination: a fix belongs in
the harness, so every project receives it. It gets there as an issue (skill `docs-close-the-stage` §6).

## 2. The scaffold — seeded once, then yours

```bash
cp "$H/boilerplate/tools/docs-check.map.json" "$H/boilerplate/tools/docs-check.ignore.json" tools/
cp -r "$H/boilerplate/docs/." docs/
cp -r "$H/boilerplate/vault/." vault/
cat "$H/boilerplate/.gitignore.snippet" >> .gitignore
cat "$H/boilerplate/.gitattributes.snippet" >> .gitattributes
```

The second one keeps the harness out of the languages GitHub shows for the project: its tools can be more
JavaScript than a small project has code. A project that has `.mjs` files of its own in `tools/` names
them back with a line `/tools/<file>.mjs -linguist-vendored` after it. **A project that already has the harness
gets these lines the same way**: check with `git check-attr linguist-vendored tools/docs-check.mjs`.

⚠️ **`tools/harness.config.json` is not in that list on purpose:** it carries `{{ }}` placeholders
and is **rendered**, like `CLAUDE.md` — the manifest lists both under `core.render.files`. Copy it
in the next step, filling the two values as you go. Leaving a placeholder in it is not cosmetic: an
unrendered value is still a non-empty string, so a check that guards itself with *"is this
configured?"* answers yes and guards nothing. The gate refuses to run while one is left, and names
the keys.

If a destination folder already exists (a `docs/` with content), copy file by file and keep yours;
the seeds are skeletons, and `RUNBOOK-ADOPT-EXISTING.md` says how existing documents map onto them.

`docs/dev/deploy-required.md` arrives with one pending block, for what must be true before a site or
an API is open to the internet. A project with no such surface deletes it.

**The licence is a question for the human, asked here:** is the repository public, or will it be? Then, with
their yes and never for the code of a company:

```bash
sed -e "s/{{ year }}/$(date +%Y)/" -e "s/{{ holder }}/<name>/" "$H/boilerplate/LICENSE-MIT.template" > LICENSE
```

## 3. The configuration — `tools/harness.config.json`

```bash
cp "$H/boilerplate/tools/harness.config.json" tools/
```

It arrives with two placeholders — `{{ project_name }}` and `{{ owner/repository }}` — and the gate
will not run until both are gone. Then open it; the `_readMe` explains every key. The ones that must
change:

| Key | Set to |
|---|---|
| `project.name`, `project.repository` | the name, and `owner/repository` on GitHub |
| `branches.integration`, `branches.release` | your two branches |
| `branches.pushToReleaseDeploys` | `true` if a push to the release branch reaches production — it changes the wording of the guard and of the delivery rule |
| `tests.filePatterns`, `tests.runner.command` | your test files and how to run the suite with a report the gate reads (Jest's JSON, or JUnit XML, which most runners write). The stack pack of §6 fills both for its language. **Give the pattern a name, not just a folder:** `tests/**/*.spec.ts` lets the gate recognise a `*.spec.ts` file cited in a document, while `tests/**` says only where the files are — with it, the check that a cited test file exists reports itself asleep |
| `packageManager` | `yarn`, `npm`, `pnpm`, or `null` to skip the package-script check |
| `siblingRepos` | the repositories that consume this one, `owner/name` — their commit hashes are recognised as theirs |
| `boundedContexts` | the values an ADR may name |
| `verification.afterEdit` | the fast check of ONE file the agent just edited — a linter or a per-file type check, e.g. `{ "files": ["src/**/*.ts"], "command": "npx eslint {file}" }`. Empty is allowed; a slow command here makes every edit slow |
| `verification.stop.commands` | what the stop gate runs before a turn that changed the repository ends — the project type check, coverage of the diff, mutation on the changed files. Keep the total under a minute or two: it runs at every turn that changed code |
| `verification.testCommandPattern` | only if the suite runs through something the default pattern does not recognise (a `make` target, a custom script) — otherwise the stop gate never sees the tests run |
| `floors.*` | leave the seed's values on day zero — see below |

Also adjust the `paths:` frontmatter of two rules — `.claude/rules/testing.md` to your test
patterns, and `.claude/rules/claims-in-code.md` to where your code lives (it ships with `src/`,
`lib/`, `app/`, `packages/`). That frontmatter is what the path-scoped load reads, and it is not
config-driven because the file is law. Leaving `claims-in-code.md` pointed at folders you do not
have means an agent editing your source gets no scoped rule at all, which without a stack pack is
the only one it would get.

### The floors, and why the gate nags about them

A **floor** is the minimum inventory below which a sweep refuses to call itself green — the
guarantee that a renamed folder or a changed glob makes the check fail instead of silently checking
nothing. A floor at `0` turns that guarantee **off** for its sweep.

The seed ships most of them at `0`, because a project on day one has no ADR, no business rule and no
Stage plan, and a gate that is red for that is a gate nobody runs. The cost is stated rather than
hidden: **every run prints the disabled floors and what each one stops guarding.** That notice is
not decoration — it is the list of work to do as the project fills in:

| Raise… | The day… |
|---|---|
| `businessRuleFiles`, `adrs` | the first rules file and the first ADR exist — set each to 1, then to the real count |
| `testFiles` | the test suite exists — set it a little below the real number of test files |
| `citedCommits` | documentation starts citing commits as evidence — a loose number, well under the real one |
| `countsInProse`, `countPairs` | prose starts carrying counts with their commands |
| `stagesWithPlan` | the first Tier M Stage has a plan under `docs/stages/` |
| `envKeys`, `envKeysWithConsumer` | the env example has its keys and the snapshot has been written once |
| `routes`, `migrations`, `packageScripts` | the stack pack's inventories exist — the pack ships them at `0` and its README gives the ratio to use |

A floor is loose on purpose: high enough to catch the sweep breaking, low enough to survive a
legitimate removal. **Lowering one is a deliberate act**, with the reason in the commit body — never
a way to quiet a red gate.

## 4. The entry file — `CLAUDE.md`

Render `boilerplate/CLAUDE.md.template` into `CLAUDE.md`, replacing the five placeholders:

| Placeholder | What goes there |
|---|---|
| `{{ project_name }}`, `{{ one_liner }}` | the name, and what the system is in one sentence |
| `{{ docs_language }}` | the language of your process documents, rules and plans |
| `{{ stack_and_commands }}` | the table of gates: types, lint, the full suite, one file, run, local services, database, migration. **The note column is the point** — what nobody finds by reading the manifest |
| `{{ architecture_facts }}` | the facts that change an agent's behaviour in every session, each measured claim with its command and date, and every "nothing mechanical enforces this" said out loud. The HTML comment in the template lists the shape |

Keep it under 200 lines. What is derivable from the code does not belong here.

## 5. Date the board, write the first rule of the house

- `docs/dev/state.md`: replace `YYYY-MM-DD` with today; write what is in flight, or "nothing".
- `docs/roadmap.md` and `docs/roadmap/step-1.md`: the first Step and its Stages, even if only one.
- `docs/business-rules/`: the first domain file from `templates/business-rules-file.md`, with the
  rules you already know and their **status** — `LIVE` only for what the code does and you want.
- `docs/adr/INDEX.md`: leave empty until a decision that restricts future work is taken.
- `vault/00-MAP.md`: the stack line and the notes you will write first.

## 6. The stack packs

Ask the human which languages the project is written in, and whether it is a back end, a front end
or both. Install one pack per language, plus `web-ui` for a web front end; a language with no pack keeps the core
checks, which ask about its manifest without reading it. The NestJS and `web-ui` packs carry rules
that depend on the kind of project.

| Language or stack | Pack | Requires |
|---|---|---|
| JavaScript, TypeScript | `javascript` | |
| Python | `python` | |
| Java, Kotlin (Maven or Gradle) | `java` | |
| Go | `go` | |
| NestJS + Sequelize | `nestjs-sequelize` | `javascript` |
| Web front end, any framework | `web-ui` | |
| Shop, subscription, game or habit app | `engagement` | |

For each language pack, copy its module and its rules, when it has any, then merge its
`harness.config.patch.json` into `tools/harness.config.json`: the `tests.filePatterns` of several
packs are joined, every other array replaces, objects merge. With two languages, keep the one
`tests.runner` of the suite the gate should compare.

```bash
mkdir -p tools/stacks
cp "$H/stacks/java/stack.mjs" tools/stacks/java.mjs        # the same for go, javascript and python
cp "$H/stacks/java/rules/"*.md .claude/rules/              # java and go have rules
```

The Go pack also brings the program that writes the suite report. Its `README.md` has two checks to
add by hand, and the source folders in its patch are the usual ones, not necessarily yours:

```bash
cp "$H/stacks/go/go-junit.mjs" tools/
```

A web front end takes the `web-ui` rule and the `screen-review` skill; the pack's `README.md` says
which tools turn the required items into checks:

```bash
cp "$H/stacks/web-ui/rules/"*.md .claude/rules/
cp -r "$H/stacks/web-ui/skills/." .claude/skills/
```

A product that sells or works to bring people back can also take the `engagement` skill:

```bash
cp -r "$H/stacks/engagement/skills/." .claude/skills/
```

The NestJS pack, on top of `javascript`:

```bash
cp "$H/stacks/nestjs-sequelize/rules/"*.md .claude/rules/
cp "$H/stacks/nestjs-sequelize/audit-addendum.md" .claude/skills/phase-4-audit/references/
cp "$H/stacks/nestjs-sequelize/docs-check.ext.nestjs.mjs" tools/
```

Then merge `stacks/nestjs-sequelize/harness.config.patch.json` into `tools/harness.config.json`
(arrays replace, objects merge) and adjust `nestjs.routePrefixes`, `nestjs.migrationsRoot` and the
pack's floors to your project. Read `stacks/nestjs-sequelize/README.md` first.

## 7. Prove it

```bash
node tools/docs-check.mjs        # green, or a list of what to fix — read each line
node tools/hooks-test.mjs        # the notices say what this environment could not exercise
node tools/test-baseline.mjs --update && git add test-baseline.json   # the suite's baseline by name
```

The gate may flag your own documents on day one (a count with no command, a link that does not
resolve). Fix them rather than declaring exceptions; an exception is for a stable false positive and
carries the condition under which it leaves.

Optional aliases in `package.json`, if the project is Node:

```json
"docs:check": "node tools/docs-check.mjs",
"hooks:test": "node tools/hooks-test.mjs",
"test:baseline": "node tools/test-baseline.mjs",
"test:baseline:update": "node tools/test-baseline.mjs --update"
```

## 8. Commit, and turn the CI on

One commit for the law, one for the scaffold and the configuration, one for `CLAUDE.md` — each with
a body saying why, in the format `CLAUDE.md` §6 fixes. Open the pull request to the integration
branch; the workflow runs the gate and the hooks test on every PR that touches documentation.

Without branch protection a red job informs and does not block — say so in `CLAUDE.md` §1.10, as the
template does, so nobody mistakes an agreement for an enforcement.

## 9. The first session

Start an agent session in the destination. The session-start hook prints the tree and the board;
the first task goes through Phase 0. If the agent asks a question written in internal vocabulary,
the question hook did not fire — check `.claude/settings.json` landed and `node` is on the path.
