# Stack pack — web interfaces

What an agent should hold to when it builds a screen, in any framework. **Off by default;** chosen
for a project that has a web front end, beside the pack of its language.

| File | Lands at | What it is |
|---|---|---|
| `rules/web-ui.md` | `.claude/rules/web-ui.md` | the rule, loaded when a screen file is touched: required, weighs the most, default, optional |
| `harness.config.patch.json` | merged into `tools/harness.config.json` | nothing yet: the checks below depend on tools the project has to choose |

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

## What loads the rule

Its `paths:` cover markup, styles, `.tsx`, `.jsx`, `.vue`, `.svelte` and `*.component.ts`. An Angular
component with an inline template and no `.component` in its name is not matched: add the project's
pattern to `paths:`.

## Where it comes from

Four working documents on interface rules, cut down: repeated rules were merged, taste became
optional, and the numbers were checked against WCAG 2.2 and web.dev on 2027-01-02. Left out for not
changing what gets built: Weber's law, the aesthetic-usability effect, the peak-end rule, serial
position, the Pareto proportion (it invites inventing usage data), hanging punctuation and movement
along an arc. The motion values under Default are starting points from one of those documents, not
from a standard.
