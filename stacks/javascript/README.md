# Stack pack — JavaScript and TypeScript

What the core hooks cannot know without knowing the language. **Off by default.**

| File | Lands at | What it is |
|---|---|---|
| `stack.mjs` | `tools/stacks/javascript.mjs` | the npm registry, asked whether a new name exists; `package.json` read by name |
| `harness.config.patch.json` | merged into `tools/harness.config.json` | test file patterns and the Jest report |

The test commands of this ecosystem are in the core's default pattern, and its cases and assertions
in the core's test guard: a project without this pack still has both.
