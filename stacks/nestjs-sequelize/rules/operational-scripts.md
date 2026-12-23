---
paths:
  - "scripts/**"
  - "src/scripts/**"
---

# Operational scripts

⚠️ **Check the `Dockerfile`: `scripts/` and `src/scripts/` can SHIP in the
production image** — the first by an explicit `COPY`, the second compiled into `dist/`. Development
tooling goes in a folder the image does not copy (`tools/`). State in `CLAUDE.md` which folders
ship.

- **A script that runs against production declares it in its header**, like the existing ones: what
  it writes, what it does NOT reach, and in what order relative to its siblings.
- **`DRY_RUN=1` is the convention**: a first rehearsal with no write, printing the counts that say
  the real size of the repair. A new script that writes honours it.
- **The count the rehearsal prints is the verification ruler**, and it goes into
  `docs/dev/deploy-required.md` as *"how to verify it ran"* — typically "rerun, and the count has to
  be 0".
- **Scripts have no spec, and that is the current convention** — do not invent the first one alone.
  The proof is the real execution against the local database, branch by branch, pasted into the
  report. Recorded as a known gap: an execution proof does not survive in a suite.
- **A script is a deploy `[finding]`, not an epilogue.** No Stage closes with a new script without
  the line in `deploy-required.md` saying **what breaks if it is forgotten** — the cost of forgetting
  here is typically silent: nothing breaks, someone just stops seeing what they saw.
