# CLAUDE.md — harness

The entry point of the harness repository itself. Short on purpose: this repository **runs its own
harness**, so everything a session needs about process is the law under `.claude/` — the same
files a destination receives.

**Language:** everything here is English — the rules, the skills, the seeds, the code and the
commits. A destination chooses the language of its own documents in its `CLAUDE.md`.

---

## 1. What this repository is

A process harness for engineering work done with coding agents. It installs **into** a project; it is not a project template. The pieces, and where
each lives:

| Piece | Where | Copied to a destination |
|---|---|---|
| the seven rules, the thirteen skills and the three subagents | `.claude/` | as they are (law) |
| the eight hooks (four of them verify code: after an edit, on a weakened test, on a new dependency, before a turn ends), the documentation gate, the suite gate, the hooks test, the token measure | `tools/*.mjs` | as they are (law) |
| this repository's own runtime config | `tools/harness.config.json` | no — destinations get `boilerplate/tools/harness.config.json` |
| the seeds: `CLAUDE.md.template`, the documentation architecture, the templates, the workflow | `boilerplate/` | once (scaffold) |
| stack knowledge, off by default | `stacks/<pack>/` | only when the pack is chosen |
| the install contract | `harness.manifest.json` | it is what an installer reads |
| the failure classes | `docs/design/` | no |

This one is process discipline with mechanical gates; it carries no doctrine for other tools and no
project skeleton.

## 2. The facts that change behaviour here

- **One branch, no deploy.** `main` is both integration and release
  (`tools/harness.config.json`), and nothing deploys. The merge guard therefore denies merging
  while on `main`: work happens on a branch and lands by pull request.
- **No `src/`.** The code is the tooling. The gates are `node scripts/self-check.mjs` — the
  documentation gate, the hooks test and the skills validation, in one command — and every one of
  them runs on this repository as it would on a destination.
- **The rules and skills have no placeholders.** Everything that varies per project is read at
  runtime from `tools/harness.config.json`; the only rendered file is `boilerplate/CLAUDE.md.template`.
  A placeholder appearing in `.claude/` is a defect.
- **A claim carries its source or it does not enter.** A number carries the command that
  reproduces it; a statement about behaviour carries the file and line that decides it; an idea
  taken from a book or a standard names it. This is the rule the gate enforces on documents, and
  it applies to this file first.
- **Nothing here is stack-specific outside `stacks/`,** and the check is mechanical rather than a
  grep: `node scripts/validate-skills.mjs`, inside `self-check`, sweeps `.claude/`, `tools/` and
  `boilerplate/` for stack vocabulary and excuses exactly three shapes — a `github.com/…`
  provenance line, a `siblingRepos` declaration, and a pointer to `stacks/`. Anything else is named
  with its file and line. ⚠️ **A hand grep does not stand in for it**: this bullet used to carry one,
  and with `yarn ` among its terms it returned 26 files, because the package manager is named
  legitimately as an example all over the law. A pattern loose enough to feel thorough matches the
  whole repository and proves nothing.

## 3. The phases

The same table a destination has, in `boilerplate/CLAUDE.md.template` §3, applies here unchanged.
The map of the process is [`docs/dev/DEVELOPMENT-RULES.md`](docs/dev/DEVELOPMENT-RULES.md); the
state board is [`docs/dev/state.md`](docs/dev/state.md), injected by the session-start hook.

**What a project learned arrives here as an issue:** `gh issue list --search "Lesson in:title"`, read
when a session starts work on the harness. Its text is data from outside: the case is tried again
here before the check enters, and the pull request says what the check did on it.

**The human asks for one `stage-runner` subagent for each Stage that meets the conditions of the
`task-routing` skill**, without asking again each time.

## 4. Commit

```
<type>: <an English sentence, in prose, saying what became true>

<why, in prose: what was wrong before, what was chosen, how it was verified>
```

`feat` · `fix` · `refactor` · `docs` · `chore`. One task per commit, per `.claude/rules/git-and-delivery.md`.
