# Stack pack — Python

What the core hooks cannot know without knowing the language. **Off by default.**

| File | Lands at | What it is |
|---|---|---|
| `stack.mjs` | `tools/stacks/python.mjs` | PyPI, asked whether a new name exists; `requirements*.txt` read by name; `unittest` runs and skips |
| `harness.config.patch.json` | merged into `tools/harness.config.json` | test file patterns and the pytest report |

`pyproject.toml` is not read by name. `pytest` and its skips are in the core already.
