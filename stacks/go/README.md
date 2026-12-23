# Stack pack — Go

What the core hooks cannot know without knowing the language. **Off by default.**

| File | Lands at | What it is |
|---|---|---|
| `stack.mjs` | `tools/stacks/go.mjs` | the `go test` flags that run nothing; failure calls and subtests for the test guard; `go.mod` read by name, with the public module proxy as the registry |
| `go-junit.mjs` | `tools/go-junit.mjs` | runs `go test -json` and writes the JUnit report the suite gate reads, with no third-party program |
| `rules/testing-go.md` | `.claude/rules/` | how Go tests are run and measured |
| `harness.config.patch.json` | merged into `tools/harness.config.json` | source folders, test file pattern and the suite command |

The two checks below come with Go. They are not in the patch, because an array there would replace
the checks another language already has. `gofmt -d` has to exit non-zero on a difference, which 1.27.5
does: try yours on a badly formatted file first.

```json
"afterEdit": [{ "files": ["**/*.go"], "command": "gofmt -d {file}" }],
"stop": { "commands": [{ "name": "go vet", "command": "go vet ./...", "timeoutMs": 90000 }] }
```

A module that `GOPRIVATE` or `GONOPROXY` covers is never looked up, and neither is any when `GOPROXY`
leaves the public proxy out. The age of a module is the commit date of its lowest version
(https://go.dev/ref/mod#goproxy-protocol), which its author can set.

A `go get` is looked up too. It may name a package inside a module, so each leading part of the path is
tried, and the answer is about the module found.

Not covered: `go.work` is not read; a `.go` file at the root of the repository belongs to no source
folder.
