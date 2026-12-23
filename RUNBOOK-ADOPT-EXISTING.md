# Runbook — adopt the harness in a repository with history

It was written for a repository that already has history: documentation in layers with no declared
hierarchy, tests that fail without anyone reading them, perhaps a branch that deploys on push. The
install takes about an hour; the honest part — writing down what the repository *is* — is a Stage of
its own.

**Principle:** the adoption is the first Stage under the process, not a step before it. It gets a
plan, an audit, a documentation closing and a report like any other — and its own lessons.

## 0. Freeze the state before

```bash
git tag -a pre-harness-$(date +%F) -m "state before adopting the harness"
git push origin pre-harness-$(date +%F)
```

A return point, and the anchor for the retroactive baseline in step 4.

## 1. Inventory, by command

Do not describe the repository from memory. Measure it, and keep the commands — they go into
`CLAUDE.md` §5 beside each number:

- the branches, and which one deploys (`git branch -r`; read the deploy workflow);
- the documentation that exists: README, ADRs, wikis, domain docs, and **their dates** — a
  document written once is partially expired, and saying so is the first honest fact;
- the tests: how many files, how many fail today and **by which names**
  (`node tools/test-baseline.mjs --update` after step 2 records exactly that);
- the conventions already in use: commit format, branch names, where scripts live and whether they
  ship in the production image (`grep COPY Dockerfile`);
- the numbers an agent will otherwise state from memory: models, routes, shared JSON blobs, money
  columns, dependency-injection cycles — each with its `grep`.

## 2. Install the core

Steps 1–3 of [`RUNBOOK-INIT-PROJECT.md`](RUNBOOK-INIT-PROJECT.md), with two differences:

- `docs/` already exists. Seed only what is missing: `docs/dev/` (state, lessons, deploy
  obligations, the process map), `docs/business-rules/`, `docs/adr/INDEX.md`, `docs/roadmap.md`.
  Existing documents stay where they are and are **claimed** in `tools/docs-check.map.json` (step 5).
- `branches.pushToReleaseDeploys` is probably `true`, and the release branch probably has no
  protection. Say both in `CLAUDE.md`.

## 3. Write `CLAUDE.md` from the inventory

The template's two slots are filled from step 1, with the commands. Three sentences that are
worth their weight:

- *"This repository deploys on push. There is no job between a wrong commit and production."*
- *"Every query must be scoped by tenant — and that is the intended rule, not the state: nothing
  mechanical checks it."* Whatever your version of this is, say it.
- *"`scripts/` ships in the production image; development tooling goes in `tools/`."*

## 4. The retroactive baseline — roadmap and rules

- **Roadmap.** Give the work already done a number. Renumber past slices as
  Stages `1.1` … `1.n` in `docs/roadmap/step-1.md`, **with the old name in parentheses, always**,
  because every older document and every card in the sibling repositories used the old name. The
  dates come from `git log -1 --format=%ad --date=short <anchor commit>`, not from memory.
- **Business rules.** From the domain docs, the audits and the code: one rule per fact that must be
  true, with a **status**. `LIVE` only when the code does it and you want it; `DEFECT` when the code
  contradicts it — the audit tells you which; `ABSENT`, `PENDING`, `AMBIGUOUS` for the rest. A rule
  without a status is a guess about what to test.
- **ADRs, retroactively.** Candidates come from the decisions the code embodies. **Each one passes a
  validation task before receiving `accepted`**: a candidate may be accepted,
  refused (a third copy of a business rule, for instance) or split in two. Record the verdicts.
- **Pending decisions.** Every place where the product document and the code disagree and the
  choice is the product's — with a recommendation, not a decision.

## 5. Claim every document, and register the day-zero debt honestly

`node tools/docs-check.mjs` will be red on day zero. That is the point; do not silence it.

- `tools/docs-check.map.json`: one **area** per large slice of the code, its paths, its documents,
  a limit. Every existing document either belongs to an area or is declared in `outsideFreshness`
  with a reason. `document-declared` lists the ones you forgot.
- Documents never read against the code go under `neverVerified`, dated — not stamped with a
  `last_verified_commit` they never earned. Bumping the field without rereading is fraud.
- Documents that cite routes, commands or migrations the tree no longer has go under
  `knownDeadCitations`, dated. They are **true findings**, visible on every run, not exceptions.
- Counts in prose with no command: add the command, or delete the number. The gate has found wrong
  numbers in always-loaded instructions, each with the correct command beside it and
  never run — that is why `count-agrees` runs them.
- The suite: `node tools/test-baseline.mjs --update` records today's failures **by name**. From
  now on a new failing name is a regression and an old one disappearing is news to declare.

## 6. The first lessons

`docs/dev/lessons-learned.md` starts empty. It will not stay empty: the adoption Stage itself
produces the first rows, and the rule of the file applies from the first — a lesson is only learned
when it has become a mechanical check or a question on a named list.

## 7. Close the adoption like any Stage

Audit (few risks will apply to an install), documentation closing (the three
sweeps, the interrogation by plan section), the report, and the request for approval to push. Then
the cards in the sibling repositories for anything the adoption revealed they must know.

## What to avoid

- Renumber and freeze the baseline **before** the first new Stage, not during it: doing it
  weeks in costs a translation table every document has to point at.
- Register the debt on day zero instead of fixing it in the adoption Stage: a red gate that says
  exactly what is old is more useful than a green one earned by rewriting forty documents at once.
- Run the hooks test from a work branch, and say in `CLAUDE.md` that the guard denies convergence on
  the release branch on purpose.
