# Service map — example

The shape of §1 of the `cross-service-impact` skill, filled with placeholders. Replace
the names; keep the columns. The same repositories go in `siblingRepos` of
`tools/harness.config.json`, so the documentation gate recognises their commit hashes as theirs.

| Repository | What it is | Consumes from this repo |
|---|---|---|
| `<org>/<api>` | this API (NestJS) | — |
| `<org>/<web>` | web front end | the HTTP routes and their response shapes |
| `<org>/<mobile>` | mobile app | the same routes, plus uploads and push |
| `<org>/<notifier>` | a service of another stack | **consumed BY us**: its HTTP API |

Confirm with `gh repo list <org>` — the list changes. ⚠️ A local clone may have `origin` pointing at
a personal fork; issues go to the **organisation**. When in doubt, ask.
