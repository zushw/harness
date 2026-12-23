# Runbook — a project that does not exist yet

The other two runbooks assume a repository with code in it.
[`RUNBOOK-INIT-PROJECT.md`](RUNBOOK-INIT-PROJECT.md) installs the harness into one;
[`RUNBOOK-ADOPT-EXISTING.md`](RUNBOOK-ADOPT-EXISTING.md) maps documents a project already has onto
the seeds. This one starts before either: there is an idea, and nothing else.

Time: an afternoon, and most of it is not typing. **The order below is the point of the document.**

---

## Why the order is what it is

The tempting order is: generate the project, write some code, add the process later. It produces a
repository whose `CLAUDE.md` describes a system nobody decided on, and a roadmap written backwards
from what was already built.

The order here is **decide, write it down, then build** — which is the same Phase 0 → 1 → 2 → 3 the
harness imposes on every Stage, applied once to the project itself. The difference on day zero is
that you are the one answering, because there is no code to read the answers out of.

⚠️ **Nothing below asks you to guess a fact.** Where a section cannot be filled honestly yet, it
says so in the file, in those words. A `CLAUDE.md` that invents its own architecture section is
worse than one that says "nothing yet": the first misleads every session, the second only the first.

---

## 1. Say what it is, in one sentence

Before a repository exists. Write it where you can see it:

> **`<name>` is a `<kind of system>` that lets `<who>` `<do what>`, and it is worth building because
> `<what is true afterwards that is not true now>`.**

If the second half will not finish, the project is not ready for a repository. This sentence becomes
`{{ one_liner }}` in `CLAUDE.md`, the first line of `docs/overview.md`, and the thing every later
decision is checked against.

## 2. Create the repository and decide the two branches

```bash
mkdir <name> && cd <name> && git init -b main
```

Decide now, because the merge guard and the delivery rule both read it:

- **integration** — where work is born and pull requests point. Usually `develop`.
- **release** — where publishing happens. Usually `main`.
- **does a push to release deploy?** On day zero the answer is usually no, and it becomes yes the
  day you wire a pipeline. It changes the wording of the guard, so revisit it then.

A one-person project on day zero may legitimately use the same name for both. The guard then denies
convergence, which is correct and inconvenient; split them when a second person arrives.

## 3. Install the harness

Follow [`RUNBOOK-INIT-PROJECT.md`](RUNBOOK-INIT-PROJECT.md) §1 to §3 — the law, the seeds, the
configuration — and stop before its §4. That gives you the rules, the skills, the hooks, the gate
and the empty documents.

Two answers are different on day zero:

- **`tests.filePatterns`** — there are no tests yet. Write the pattern you *will* use
  (`tests/**/*.spec.ts`, `tests/test_*.py`), with a name in it, not just a folder.
- **`floors.*`** — leave every one at `0`. They are all correct at zero today, and the gate prints
  which sweeps that leaves unguarded on every single run, with a suggested value the moment an
  inventory appears. You will not have to remember.

## 4. Decide the shape: layers, or none

**This is a material decision and it is yours.** Read
[`boilerplate/scaffold/ports-and-adapters/README.md`](boilerplate/scaffold/ports-and-adapters/README.md)
and answer one question honestly:

> Will this system outlive its first technology choice?

- **Yes** — the database, the queue or the provider is plausibly swapped one day, or the business
  rules are worth testing with none of them running. Take the layered layout:

  ```bash
  cp -r <harness>/boilerplate/scaffold/ports-and-adapters/src/. src/
  ```

  Then declare `architecture.layers` in `tools/harness.config.json` (the README has the block to
  paste). From that moment an import pointing the wrong way is named with its file and line.

- **No** — a script, a command-line tool, a service that is one adapter over one API. Leave
  `architecture.layers` empty. The check sleeps and says it is asleep. **This is a real answer**,
  not a lesser one: four folders in a project that needed one file is a cost with no return.

Deciding this now, and not after there is code, is the whole reason it is step 4. Layers imposed on
an existing codebase is a refactor; layers laid before the first file is a folder copy.

## 5. Let the framework generate the code

Every ecosystem ships a generator, and it writes a better skeleton than this repository could —
and keeps it current as the framework moves. Run it now:

```bash
# whatever your ecosystem's generator is, in this directory
```

Then reconcile it with step 4: most generators produce a flat `src/`, so move what they wrote into
the layer it belongs in. The test is in [`.claude/rules/architecture.md`](.claude/rules/architecture.md)
— *what would have to change if you swapped the technology?* The generated HTTP server is an
adapter; the generated configuration loader is infrastructure.

If a generated file resists placement, that is information: it usually means it does two things.

## 6. Fill `CLAUDE.md`, and say what is not known yet

Now do §4 of [`RUNBOOK-INIT-PROJECT.md`](RUNBOOK-INIT-PROJECT.md), with one change for day zero.

`{{ stack_and_commands }}` is fillable immediately — the generator just told you how to run the
thing, and the note column is where you write what the manifest does not say.

`{{ architecture_facts }}` is **not** fillable yet, and must not be invented. Write, literally:

```markdown
Nothing measured yet — this project is days old. Each fact arrives here with the command that
produces it and the date it was run, and never before.
```

That section grows one line at a time, and every line carries its command. It is the most valuable
part of the file after a year and the emptiest part on day one, and both are correct.

## 7. Write the map of the work

- `docs/overview.md` — what the system is, by domain. On day zero this is the sentence from step 1
  plus the two or three areas you already know exist. Its status stays `draft` until it describes
  something real.
- `docs/roadmap.md` and `docs/roadmap/step-1.md` — the first Step and its Stages. **One Step is
  enough**, and one Stage in it. The state vocabulary the gate reads is in the comment inside the
  seed: a cell says done by *beginning* with the mark or the word.
- `docs/dev/state.md` — today's date and what is in flight. On day zero: "nothing yet — the first
  Stage is 1.1."
- `docs/business-rules/` — the rules you already know, with status. `LIVE` only for what the code
  actually does, which on day zero is almost nothing. Most will be `PLANNED`.
- `docs/adr/INDEX.md` — leave empty. The first decision that restricts future work goes here, and
  the choice in step 4 is a strong candidate for it.

## 8. Prove the whole thing runs

```bash
node tools/docs-check.mjs
node tools/hooks-test.mjs
```

The gate will be almost entirely asleep and will say so, sweep by sweep, with the unguarded floors
listed. That is the correct output for a project this age. **What must not happen is a violation you
shrug at**: on day zero every finding is about a document you just wrote, and fixing it takes a
minute. Fixing it in six months takes an afternoon of archaeology.

## 9. The first session, and the habit that matters

Start an agent session. The session hook prints the tree and the board; the first task goes through
Phase 0.

From here the harness works as it does anywhere. The one thing specific to a young project:

⚠️ **Read the unguarded-floors notice at the bottom of every gate run.** It shrinks on its own as
you raise floors, and it tells you which to raise, with a number. A project that ignores it for a
year has a gate that checks its documentation and guarantees nothing about its inventories — which
looks exactly like a gate that works.

---

## What this runbook deliberately does not do

- **It does not generate code.** A skeleton frozen in this repository would rot against every
  framework release, and the framework's own generator is better and maintained. What is here is
  the shape and the rule that holds it.
- **It does not pick your stack, your database or your test runner.** Those are yours, and the
  configuration is where you tell the harness what you chose.
- **It does not set up CI beyond the documentation gate.** The workflow that ships runs the gate and
  the hooks test on every pull request. Your own build and test jobs are yours to add, and the day
  you do, they belong in the `CLAUDE.md` table as gates with evidence.
