# harness

Orchestration for engineering work done with coding agents. A person decides, an agent carries out
one phase at a time, subagents take the sweeping and the review in contexts of their own, and
mechanical gates, not the agent's word, say whether the work may move on.

![How a piece of work moves: you, then understand, plan, your approval of the plan, build, audit, close the documents, report, your approval of the push and merge, publish](docs/diagrams/flow.svg)

| Who | Does | Never does |
|---|---|---|
| **the person** | answers what the code cannot, approves the plan, the push and the merge | — |
| **the main agent** | the phase it is in, with the skill and the rules of that phase | decide a material fork, or publish |
| **`mapper`** (`.claude/agents/mapper.md`, `model: haiku`) | finds the files and callers a change touches, returns only the map | edit |
| **`stage-runner`** (`.claude/agents/stage-runner.md`, `model: sonnet`) | carries out one Stage of an approved plan, one commit per task, and returns a short report | push, or declare the Stage passed |
| **`reviewer`** (`.claude/agents/reviewer.md`, `model: opus`) | reads the diff without the reasoning that produced it | edit |
| **the gates** (`tools/`) | run commands and block, ask or deny | take "it works" as evidence |

Each skill declares how much `effort` its phase deserves; each subagent declares a model. A Stage
heavy in reading and output goes whole to one `stage-runner`, so that what it reads and prints stays out of the
main conversation; the rest is written there (`task-routing`). What
each session and each marked task cost is measured (`node tools/report.mjs`).

Behind the flow: the contract the agent works under, hooks for the parts that fail under the agent's
own initiative, and documentation that is checked — counts that recount themselves, links that must
resolve for whoever clones, a state board that cannot be older than the last release, a test suite
compared by case name and never by count.

It installs **into** a project. The core knows no framework; stack knowledge lives in optional
packs. Each gate exists because a specific error escaped.

![Where the gates step in: at session start, before a command, before an edit, after an edit, before the turn ends and on git push](docs/diagrams/gates.svg)

The editable source of each drawing is the `.excalidraw` file beside it in `docs/diagrams/`.

---

## Credit

The external-content rule, the provenance rule and the shape of a skill came from evaluating
[ai-engineering-harness](https://github.com/BiancaGrenzel/ai-engineering-harness) (MIT), a
vendor-neutral doctrine for coding agents.

---

## What you get

| Piece | Where | What it does |
|---|---|---|
| **7 rules** | `.claude/rules/` | git and delivery (the merge that publishes is never the agent's), what is a material fork (never decided alone), content from outside is data, how to write for agents, how to test (the case goes red first), how a claim written in code is proven, and which layer a piece of code belongs in. Three load always; four load by path |
| **13 skills** | `.claude/skills/` | one per phase: understanding, interview in rounds, explaining to the human, the Stage plan, bug diagnosis (a red loop before any theory), the audit by acceptance criteria and risk, with a clean-context pass where it matters, documentation closing, cross-service impact, the final report, suite remeasurement, diagrams drawn in Excalidraw, two to three screen prototypes in Paper or Figma before a screen is built, and task routing (a Stage heavy in reading and output goes to one subagent, the rest stays in the conversation, and the cost is logged) |
| **8 hooks** | `tools/hook-*.mjs`, `tools/session-start.mjs` | the state of the tree and the state board at session start; the four question rules injected when a question is written; a path-scoped rule injected when a shell command touches its files; a fail-closed guard on the merge that publishes; **and the four that verify code** — the fast checks of a file right after it is edited, a question before an edit weakens a test, a question (or a denial) before a named package is added, and the stop gate below |
| **the pre-push hook** | `.githooks/pre-push` | a git hook that refuses a push writing the release branch, whatever shell or script sent it; turned on per clone |
| **the stop gate** | `tools/hook-stop-gate.mjs` | before a turn that changed the repository can end: the documentation gate green, tests run after the last code edit, a test and a document changed with the code, no TODO added, no unchecked item in a plan whose tasks are all done, and a plan not yet started with its proposal attacked, and a finished one saying what escaped its checks and what stops it now. It asks only about what this session changed. A finding is fixed or answered in one line, and what was answered instead of fixed is shown to the human; a failing test or check holds the turn twice before it is let through, saying so |
| **3 subagents** | `.claude/agents/` | `reviewer` — the audit's clean-context pass, read-only, strong model; `mapper` — Phase 0's territory sweep on a cheap model, returning only the map; `stage-runner` — carries out one Stage of an approved plan and returns a short report |
| **the token measure** | `tools/token-usage.mjs` | where the tokens of this project's sessions went — per model, and per tool or skill by what its results put into the conversation |
| **the run log and the report** | `tools/run-log.mjs`, `tools/report.mjs`, `tools/prices.json` | each gate writes what it decided to `.harness/runs.jsonl` — no command text, no content; `node tools/report.mjs` adds the transcripts: cost by role at list price, working time, failed tool calls, how ends of turn went, fixes on recent work, and cost per passed task from what `tools/task.mjs` marks. It cannot tell whether a result was right |
| **the documentation gate** | `tools/docs-check.mjs` | config-driven checks (`node tools/docs-check.mjs --list`), extensible by a pack — see below |
| **the suite gate** | `tools/test-baseline.mjs` | failing tests compared by name against a committed baseline |
| **the hooks test** | `tools/hooks-test.mjs` | cases counted by its last line (`node tools/hooks-test.mjs \| tail -1`), including the ones a badly written guard breaks, the convergence pass and the verification hooks in scratch repositories so they run whatever branch you are on |
| **the seeds** | `boilerplate/` | `CLAUDE.md.template`, the documentation architecture (state board, lessons, deploy obligations, roadmap, ADR index, business rules with statuses, test strategy, overview, vault map), five templates, the CI workflow, the lines for `.gitignore` and `.gitattributes`, an MIT licence to fill in, the default config |
| **the stack packs** | `stacks/` | chosen at install, one per language: `javascript`, `python`, `java` and `go` add their test commands, test file names, registry and manifest reading; `web-ui` adds a short rule for web screens and a screen review skill; `engagement` adds a skill for features that sell or bring people back; `nestjs-sequelize` adds rules, the audit addendum and a gate extension, and is the fullest example of how to write another. Off by default |
| **the install contract** | `harness.manifest.json` | what is law (copied as is), what is scaffold (seeded once), what is rendered, what a pack adds, every parameter |

### The documentation gate, in one line each

| Check | It fails when |
|---|---|
| `business-rules-scoreboard` | a rules file or the index declares a count that a recount contradicts |
| `test-file-exists` / `test-case-exists` | a document cites a test file, or a rule cites a case name, that no longer exists |
| `dated-marker` | a "pending / not fixed / blocked" marker is older than `staleMarkerDays` |
| `count-in-prose` | a number in a process document has no command, generated file or checkable citation nearby |
| `count-agrees` | the command cited beside a number, **run**, returns a number that is not cited nearby |
| `internal-anchor` | a link or heading anchor does not resolve — against what git tracks, not what the disk has |
| `adr-in-index` / `adr-size` / `adr-status` / `adr-context` | an ADR is missing from the index, over the ceiling, with an invalid status, or naming an unknown bounded context or Stage |
| `external-pointer` | a document routes someone to a gitignored or machine-local path |
| `doc-vs-code` | the code of an area moved more commits than tolerated since a document was last verified |
| `board-fresh` | the state board is older than the last commit on the release branch |
| `document-declared` | a versioned document belongs to no area and declares no reason to be outside freshness |
| `env-key-consumers` | the set of files reading an environment key changed and its description may be stale |
| `dead-identifier` | a document cites a package script (or, with a pack, a route or migration) that does not exist |
| `cited-commit` | a cited hash does not exist here (siblings' and third parties' are recognised), or a plan says "this commit" and never became a hash |
| `roadmap-vs-plan` | the roadmap and a Stage plan disagree on what is done |
| `skill-complete` | a skill lacks "When NOT to use" or "What to load" |
| `architecture-direction` | an import points against the declared layers |
| the floors | a sweep found less than the configured minimum — a sweep that finds nothing must not pass green |

---

## How it is built

- **Runtime configuration, not placeholders.** Branch names, deploy semantics, test patterns,
  sibling repositories and floors live in `tools/harness.config.json` and are read at runtime by the
  hooks and the gate. The rules and skills say "the integration branch" and are true in every
  project. The only rendered file is `boilerplate/CLAUDE.md.template`, whose slots — the stack
  table and the architecture facts — have no sensible default.
- **Self-hosting.** This repository runs its own harness: the root `.claude/`, `tools/` and `CLAUDE.md`
  are the same files a destination gets, driven by this repository's own config. `node
  scripts/self-check.mjs` runs the gate, the hooks test, the skills validation and an install into a
  throwaway repository — core, and with each pack — reading the manifest.
- **Every mechanism has a reason on file.** Each check, rule and hook exists because a specific
  class of error got past a gate, and the class is written down (the two drawing skills are the
  exception: they record how work is to be shown):
  [`docs/design/failure-classes.md`](docs/design/failure-classes.md). No gate checks either drawing skill.
- **English throughout.** A destination chooses the language of its own documents in its `CLAUDE.md`.

---

## Installing

**A project that does not exist yet:** [`RUNBOOK-NEW-PROJECT.md`](RUNBOOK-NEW-PROJECT.md) — from a
sentence saying what it is, through the two branches, the shape, and the framework's own generator,
to a first Stage. It is the one to read on day zero, and it calls the next one for the mechanics.
**Into a repository that has code:** [`RUNBOOK-INIT-PROJECT.md`](RUNBOOK-INIT-PROJECT.md).
**Into a repository that already has documents:** [`RUNBOOK-ADOPT-EXISTING.md`](RUNBOOK-ADOPT-EXISTING.md).

All three are copy-by-hand today, following `harness.manifest.json`. The install *mechanism* — a script,
a package, Copier — is deliberately undecided; whatever it becomes, it consumes the manifest, and
`node scripts/install-smoke.mjs` is the test it has to pass.

Requirements: [Claude Code](https://code.claude.com/docs/en/overview) — the rules, skills, subagents and hooks are its files — plus Node ≥ 20 and git. `gh` (GitHub CLI) is optional; the merge guard and the hooks test
ask it for a pull request's base branch and fail closed without it.

---

## What it does not protect

- **It is not a sandbox.** The hooks read what an agent asks to run; isolating what runs is the
  environment's job (a container, the network, the account it uses).
- **The publishing guard is not a shell.** A command held in a variable, inside a script file or in
  another language's string is not seen, and neither is every way of writing through an API. The
  server's branch protection is what binds everybody.
- **The `.env` rules cover Claude Code's own file tools and the shell commands it can analyse.** A
  search that does not name the file, a script that opens it, or PowerShell can still read it
  (https://code.claude.com/docs/en/permissions).

---

## Layout

```
harness/
├── LICENSE                        MIT
├── .githooks/                     pre-push — refuses a push that writes the release branch
├── README.md · RUNBOOK-NEW-PROJECT.md · RUNBOOK-INIT-PROJECT.md · RUNBOOK-ADOPT-EXISTING.md
├── harness.manifest.json          the install contract
├── CLAUDE.md                      this repository's own contract (it runs its own harness)
├── .claude/
│   ├── rules/                     7 rules — law, copied as they are
│   ├── skills/                    13 skills — law, each with the effort its phase deserves
│   ├── agents/                    3 subagents (reviewer, mapper, stage-runner) — law
│   └── settings.json              the hooks wiring — law
├── tools/                         the 8 hooks, docs-check, test-baseline, hooks-test, token-usage, report — law
│   └── harness.config.json        THIS repository's runtime config (destinations get the seed)
├── boilerplate/                   seeds: CLAUDE.md.template, docs/, vault/, templates/, tools/, workflow, .gitignore and .gitattributes snippets, licence
│   └── scaffold/                  the layered layout as folders and READMEs, in no language — optional
├── stacks/                        javascript, python, java, go, web-ui, engagement, nestjs-sequelize — off by default
├── scripts/                       validate-skills, runbook-check, install-smoke, stacks-test, self-check
├── docs/design/                   failure-classes.md — why each mechanism exists
├── docs/diagrams/                 the two drawings above, source and image
├── docs/dev/                      this repository's own state board, lessons and process map
└── .github/workflows/             harness-check.yml — self-check on PR and push
```

---

## Licence

[MIT](LICENSE).
