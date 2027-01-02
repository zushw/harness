# Motion and effects

"WCAG" is <https://www.w3.org/TR/WCAG22/>. A **Required** item left broken means the change is not done;
departing from a **Default** one is said, with the reason.

## Required

- **What moves on its own can be paused, stopped or hidden** when it sits beside other content:
  movement, blinking or scrolling that lasts over 5 seconds, and content that updates itself,
  however briefly (WCAG 2.2.2).
- **Nothing flashes more than three times in a second** (WCAG 2.3.1).

## Default

- Overlapping elements fade as one group (`opacity` on the parent).
- Animate `transform` and `opacity`; `filter: blur` on small elements only.
- An animation never blocks a click or a key.
- Small elements (button, menu, tooltip) finish within 300 ms; a panel or a whole view may take
  longer.
- Entering eases out; something already on screen that moves eases in and out.
- An element enters from about `scale(0.95)` with `opacity: 0`, not from zero.
- A menu or popover grows from its trigger (`transform-origin`).
- Hover effects sit under `@media (hover: hover)`, and nothing is reachable by hover alone.
- A hover that moves an element is detected on the parent and moves the child, so it does not flicker.
- A staggered entrance is for a view seen rarely, with the whole sequence capped.

## Optional effects

Only when asked for or when the design has them: a pulse on save, an element that grows into its
detail view, a blurred cross-fade between icons, a pressed button at `scale(0.97)`, the next tooltip
without delay, elastic resistance past an edge, a wipe reveal, a slashed zero in codes, a highlight that reaches past its text so the item does not shift, a
gradient with eased stops, hold-to-confirm (never the only way), a celebration for something
rarely completed. A number
that rolls is decoration only: money and data change at once, because the values in between are not
true. `will-change: transform` goes where a jitter was seen. Use the animation library the project
already has; one effect does not earn a dependency.
