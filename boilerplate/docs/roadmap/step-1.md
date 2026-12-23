---
status: open
updated_at: YYYY-MM-DD
bounded_context: <one of boundedContexts in tools/harness.config.json>
---

# Step 1 — <theme>

**What this Step establishes, in one sentence:** <what becomes true when it closes>.

---

## Stages

| Stage | Name | Tier | State | What becomes true |
|---|---|---|---|---|
| **1.1** | <slug> | M | pending | <one sentence> |

<!-- The gate `roadmap-vs-plan` reads the STATUS ROW — the row whose first cell is the Stage
     number. A Stage with a plan under docs/stages/ has to appear here; a Stage marked done here
     cannot have open tasks in its plan, and a plan with no open tasks cannot be unmarked here. -->

## Order, and why

<!-- Which Stage blocks which, and the reason. A Stage that touches a contract the consuming apps
     read goes after the Stage that gives them a way to migrate. -->

## Decisions this Step is waiting on

<!-- Pointers to docs/business-rules/90-pending-decisions.md, one line each. -->

## Warnings for whoever picks up the next Stage

<!-- The traps already found: a doc that lies, a test that is decorative, a folder that ships. -->
