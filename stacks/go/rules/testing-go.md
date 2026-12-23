---
paths:
  - "**/*_test.go"
---

# Tests in Go

The core testing rule (`.claude/rules/testing.md`) holds for these files too. What Go adds:

- **The gate that compares failing cases by name** is `node tools/test-baseline.mjs`, through
  `tools/go-junit.mjs`. It passes with the failures the baseline already has, which is why that run
  does **not** count as "the tests ran" for the stop gate: `go test ./...` does.
- **A skipped case is not a passed one.** A case that needs a service skips when its address is not
  set, and **fails** when the address is set and the connection is refused.
- **Time is not slept through.** `testing/synctest` runs timers on a fake clock
  (https://pkg.go.dev/testing/synctest, since Go 1.25); a test that sleeps for real is slow on a good
  day and red on a busy one.
- **What two goroutines share is tested with two goroutines and `-race`.** The detector only finds
  the races that happen while the code runs (https://go.dev/doc/articles/race_detector).
