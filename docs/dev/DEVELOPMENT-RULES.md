# Development rules — this repository

This repository runs its own harness on itself. The map of the process is the seed it ships,
[`boilerplate/docs/dev/DEVELOPMENT-RULES.md`](../../boilerplate/docs/dev/DEVELOPMENT-RULES.md),
applied here as it is — with three deltas, which are the facts of this repository and not of a
project that installs it:

1. **One branch.** `main` is both the integration and the release branch
   (`tools/harness.config.json`), and nothing deploys on push. The merge guard therefore denies
   merging while on `main`, which is right: work on this repository happens on a branch and lands
   by pull request.
2. **No source tree.** There is nothing under `src/`; the code here is the tooling under `tools/`
   and `scripts/`, and the gates that apply are the documentation gate, the hooks test and the
   skills validation — `node scripts/self-check.mjs` runs the three.
3. **Every document here is law or design.** The map in `tools/docs-check.map.json` declares each
   one as `outsideFreshness`; there is no code area for a document to age against.

Everything else — the phases, the gates, the lessons cycle — is the seed, unchanged.
