# Stack pack — Java (Maven or Gradle, JUnit)

What the core hooks cannot know without knowing the language. **Off by default.**

| File | Lands at | What it is |
|---|---|---|
| `stack.mjs` | `tools/stacks/java.mjs` | test commands of Maven and Gradle, and the flags that skip them; JUnit 5 cases for the test guard; `pom.xml` read by name, with Maven Central as the registry |
| `rules/testing-java.md` | `.claude/rules/` | how the tests of the JVM are run and measured |
| `harness.config.patch.json` | merged into `tools/harness.config.json` | test file patterns, the suite command and its report folders |

Not covered: a Gradle manifest is not read by name, and a manifest written through the shell is not
seen.
