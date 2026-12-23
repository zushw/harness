# The layout, and why it is only folders

Five folders and a rule. There is **no code here**, in any language, on purpose: what travels
between a Python service and a TypeScript one is the direction of the dependencies, not a file. The
framework's own generator writes the code — every ecosystem ships one, and it writes a better
skeleton than this could and keeps it current as the framework moves. This lays the shape over
whatever that produced.

Copy `src/` into the project, adjust the names to the language's convention (`snake_case` folders in
Python), and declare the layers in `tools/harness.config.json` so the gate can hold the rule:

```json
"architecture": {
  "style": "ports-and-adapters",
  "layers": [
    { "name": "domain",         "folders": ["src/domain"],         "mayImport": [] },
    { "name": "ports",          "folders": ["src/ports"],          "mayImport": ["domain"] },
    { "name": "application",    "folders": ["src/application"],    "mayImport": ["domain", "ports"] },
    { "name": "adapters",       "folders": ["src/adapters"],       "mayImport": ["domain", "ports", "application"] },
    { "name": "infrastructure", "folders": ["src/infrastructure"], "mayImport": ["*"] }
  ]
}
```

From then on, an import pointing the wrong way is named with its file and line by
`node tools/docs-check.mjs`. The full rule, and the test for deciding which folder a new piece
belongs in, is `.claude/rules/architecture.md`.

## Do not take this by default

Four layers in a project that needed one file is a cost with no return, and the sincerest version of
this document says so. Use it when the system will outlive its first technology choice — when the
database, the queue or the provider is plausibly going to be swapped, or when the business rules are
worth testing without any of them running.

For a script, a command-line tool, or a service that is one adapter and nothing else: leave
`architecture.layers` empty. The check sleeps, says it is asleep, and nothing pretends.

## Raising the floor

Once the code is really there, set `floors.layeredFiles` in the configuration to a little under the
number of source files inside the layers. Without it, a renamed folder makes the sweep find nothing
and pass green — which is the failure the floors exist for.
