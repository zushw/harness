# Stack pack — web interfaces

What an agent should hold to when it builds a screen, in any framework. **Off by default;** chosen
for a project that has a web front end, beside the pack of its language.

| File | Lands at | What it is |
|---|---|---|
| `rules/web-ui.md` | `.claude/rules/web-ui.md` | short, loaded when a screen file is touched: what is required in any change, and which reference to read per subject |
| `skills/screen-review/` | `.claude/skills/screen-review/` | the review before done or before a merge, and the references: one file per subject, with its required and default items |
| `harness.config.patch.json` | merged into `tools/harness.config.json` | nothing yet: the checks below depend on tools the project has to choose |

A detail lives in one reference, read both when building (the rule points to it) and when reviewing
(the skill reads it). A line moves up to the rule when a real session misses it without it.

## Making the required items mechanical

The rule is read by the agent; none of it is enforced until the project adds the tool. Each one is
a new development dependency, so the human decides.

- **Templates, as each file is edited.** In Angular, angular-eslint's
  `angular.configs.templateAccessibility` on `**/*.html`
  (<https://github.com/angular-eslint/angular-eslint/blob/main/docs/CONFIGURING_ESLINT.md>), then in
  `tools/harness.config.json`:

  ```json
  "verification": { "afterEdit": [{ "files": ["src/**/*.html"], "command": "npx eslint {file}" }] }
  ```

  `afterEdit` is an array, and a pack patch replaces arrays, which is why the patch leaves it alone.
- **The rendered page**, in the end-to-end tests: an accessibility scan such as axe, and one case at
  320 px asserting that `scrollWidth` does not pass `clientWidth`. Add its command to
  `verification.stop.commands`.

Three limits of the automatic checks, to know before trusting a pass:

- **Contrast and width need a real browser.** New Angular projects run unit tests in Vitest with
  jsdom (<https://angular.dev/guide/testing>), where axe's `color-contrast` rule is known not to work
  (<https://github.com/dequelabs/axe-core>); inference: jsdom lays nothing out, so the 320 px case
  belongs in the browser too.
- **axe ships its `target-size` rule disabled**
  (<https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md>): enable it.
- Inference: a scan sees only what is on screen, so run it in the empty, error and open-dialog
  states as well as the full one.

In Angular, `@angular/animations` is deprecated since 20.2: use CSS with `animate.enter` and
`animate.leave` (<https://angular.dev/guide/animations/migration>).

## What loads the rule

Its `paths:` cover markup, styles, `.tsx`, `.jsx`, `.vue`, `.svelte`, `*.component.ts` and
`src/app/**/*.ts`: the Angular style guide names a component `user-profile.ts`
(<https://angular.dev/style-guide>), so a service under `src/app` loads the rule too. A project that
keeps its components elsewhere adds its folder to `paths:`.

## Where it comes from

Four working documents on interface rules, cut down: repeated rules were merged, taste became
optional, and the numbers were checked against WCAG 2.2 and web.dev on 2027-01-02. Left out for not
changing what gets built: Weber's law, the aesthetic-usability effect, the peak-end rule, serial
position, the Pareto proportion (it invites inventing usage data), hanging punctuation and movement
along an arc. The motion values under Default are starting points from one of those documents, not
from a standard.

The three items on the first screen, the saved copy and the slow network come from a fifth document,
about how long an app takes to open. Its timings cite no source and were left out. They entered
without a trial: no run shows an agent failing without them.

## Tried and left out

On 2027-01-02, on a small sample, which is a hint and not a proof:

- **A list of signs of a generic screen.** Three screens built by an agent with the rule alone, three
  with the list too, one model. Gradient text and uppercase labels over headings appeared in none;
  a grid of identical cards the content did not ask for appeared once, without the list.
- **The Impeccable detector** (engine 0.1.59). Of eleven defects planted in an Angular component it
  reported two from the source files, and five from the same content as a built page, with no false
  alarm on a clean one. Missing alternative text, a missing label, a removed focus outline, a fixed
  width and a small target went unreported. Its scan of a running page was not tried.

