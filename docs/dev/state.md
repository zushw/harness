# State — updated on 2027-01-02

> **Rule of this file: state is REPLACED, never appended** — there is no "before, on…" here. What
> happened lives in the `git log`.

## In flight

**A web front end has its own pack, `web-ui`:** a short rule loaded when a screen file is touched,
that says which reference to read per subject, and the `screen-review` skill. The checks that would make it mechanical are described in its
`README.md` and wired in no project yet. Not yet read by an agent building a real screen. Products
that sell or work to bring people back have the `engagement` pack, one skill, not yet used.

**The audit asks where input from outside ends up, and the deploy seed lists what a site needs before
it is public.** Neither was tried: no run shows an agent missing an injection without the new item,
and no project was installed with the new seed.

**An install no longer changes the language GitHub shows for a project, and asks about the licence.** The lines for `.gitattributes` are
in `position-ingest`, where GitHub had not counted again yet; no other project has them yet. The question about the licence was not yet asked in
a real install.

**A delivery takes one yes.** The report ends on one question that covers the push, the pull request
and the merge into the integration branch, and the board no longer records any of the three. Not yet
tried in a real Stage. To compare with: the eleven Stages of `charge-service` took 30 messages of the human and US$ 7.65 at
list price from the first yes to the merge, read from the transcripts, which are not versioned.

**The hooks hold wherever the shell is, and the stop gate waits for the last task.** Each hook is called
by its path from the project folder: before, a `cd` into a subfolder turned all of them off. Tried
with Claude Code 2.1.358 on Windows, in a repository and in a worktree of it. A project has this only
when its copy is updated. The open criteria of a plan are asked about when every task of it is done.

**A finished Stage is asked what escaped its checks.** The stop gate lists the corrections of the
delivery and holds the turn until the plan names the lessons they left, each with why it happened and
why nothing caught it; what belongs to the harness leaves as an issue here. Run over past deliveries
that had a plan: it would have asked in 12 of 12 of `charge-service`, and in 14 of 25 (the others had
tasks still open) and 2 of 2 of two private projects. Not yet answered by an agent in a real
Stage; what shows that it works is the same cause not coming back. Four checks that were stuck in
projects are now in `stage-plan` and `docs-close-the-stage`; only the one from `charge-service` was
used before.

**A plan is asked whether its proposal was attacked.** The skill `stage-plan` has four questions for a
proposal, and the stop gate holds a plan with every task pending until the table with the answers has
no empty cell. Tried on one real case, with agents that had it and agents that had not: the repeated
data left the favourite option, and nobody recommended what was not settled. An agent that starts
again when questioned did not depend on it.

**Version 0.1.0, with code verification.** The seven rules, the thirteen skills (each with an
`effort`), three subagents (`reviewer`, `mapper`, `stage-runner`), eight hooks — four of them
verifying code: after an edit, on a weakened test, on a new dependency, and the stop gate before a
turn that changed the repository ends — the documentation gate, the token measure, the boilerplate
seeds and templates, the stack packs, and the runbooks. `node scripts/self-check.mjs` runs the gate,
the hooks test, the skills validation, and an install into a throwaway repository — core, and with
each pack.

**The guards read commands, for Bash and PowerShell.** `tools/shell-words.mjs` splits a line into
what it would execute; the publishing guard, the dependency guard and the test clock use it. It is
not a shell: a command held in a variable, a PowerShell alias or a script file is not seen, and the
repository has no server-side branch protection behind it. The net under it is a git `pre-push`
hook (`.githooks/`), which reads the refs being sent and is turned on per clone.

**Exercised on this repository, not yet in a destination:** the stop gate ran on the session that
built it — it caught a false positive in its own marker check and asked for a test rerun after a
failed command — but no project with a real suite has installed it. The first one that does is
where `verification.afterEdit` and `verification.stop.commands` (coverage of the diff, mutation) get
their first real values.

**Sessions are measured.** The gates write their verdicts to `.harness/runs.jsonl` and
`node tools/report.mjs` joins them with the transcripts: cost by role at list price
(`tools/prices.json`, dated), working time, how ends of turn went, fixes on recent work. Not
measured: whether a result was right.

**A Stage goes whole to one subagent:** the `task-routing` skill sends a planned Stage that reads
and prints much more than the conversation will reuse to one `stage-runner`, which commits each task
and returns a short report; the `reviewer` reads its diff, and everything else stays in the main
conversation. Tried once in a throwaway project, never on a real Stage: the main conversation ended
smaller, and with the reviewer the total cost was higher than doing it all there with no review. One
run does not settle the cost.

**The stop gate asks a session about its own changes.** It keeps the list of what the session edited
and what its shell commands wrote, and a failing test or check holds the turn twice.

**The core knows no language; a stack pack adds it.** The hooks load `tools/stacks/*.mjs`; the
`javascript`, `python`, `java` and `go` packs are chosen at install, `web-ui` for a front end and `engagement` for a product that sells or brings people back. The suite gate reads Jest's JSON or
JUnit XML, and an edit to a dependency manifest is asked about with or without a pack. The core
still carries default patterns of several ecosystems for test commands and test weakening, as a
fallback. No pack yet for other languages, and the `java` pack does not read a Gradle manifest by
name.

**The sweeps stay in their own tree.** A directory with its own `.git` — another session's worktree,
a clone — is not entered by the documentation gate, the suite gate's report walk or the skills
validation.

**Still open on the gates:** what another session writes while a command of this one runs is counted
as this one's; a test piped into another command hides its failure.

**Next: be as good for a project starting from nothing as for one already running.** Today the
install runbook assumes a repository that already has code, a stack and a history. A project on day
zero receives seeds it cannot fill and a gate that sleeps through nearly every check. Closing that
is the open work.

**Not decided yet, on purpose:** how a project installs this — a script, a package, or a copy by
hand. The contract is `harness.manifest.json`, and `scripts/install-smoke.mjs` proves it is
executable; choosing the mechanism needs its own research and is a task of its own.

## Waiting for a human decision

None. The repository is public: `zushw/harness`.

## Uncorrected findings

A file listed by itself in an area of `tools/docs-check.map.json` is reported as belonging to no
area.

## Pointers

- why each mechanism exists: [`../design/failure-classes.md`](../design/failure-classes.md)
- the lessons of this repository: [`lessons-learned.md`](lessons-learned.md)
- installing into a project: [`../../RUNBOOK-INIT-PROJECT.md`](../../RUNBOOK-INIT-PROJECT.md)
