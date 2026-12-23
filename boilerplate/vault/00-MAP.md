---
tags: [MOC, root]
type: MOC
---

# <project> — Map

> **<stack in one line>** · <n> modules · <n> models · ~<n> endpoints — each count with its command.

This vault is the agent's atomic map of the system: **how each area works today**, hand-written,
read from the code. Read this file first, then jump to the note that matches the task. A note is
opened, not cited: tables first.

## Quick orientation

- `stack.md` — the full technology list
- `<area>.md` — one note per area that has a mechanism worth a page: authorization, tenancy,
  real-time, notifications, money, the domain's core flow

## Conventions

- <the route prefix, the tenancy rule, the soft-delete convention — each with whether anything
  enforces it>

## Where docs already live

- `docs/dev/state.md` — **what is in flight now** and what waits for a human decision
- `docs/business-rules/` — what has to be true, with status
- `docs/adr/INDEX.md` — the decisions that restrict future work

## How this vault stays current

Each note carries `last_verified_commit` in its frontmatter, and the documentation gate
(`doc-vs-code`) counts the commits that entered the note's area since then. Whoever closes a Stage in
an area rereads the area's note and bumps the field — **bumping without rereading is fraud**.
