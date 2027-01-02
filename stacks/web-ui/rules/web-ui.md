---
paths:
  - "**/*.{html,css,scss,sass,less}"
  - "**/*.{tsx,jsx,vue,svelte}"
  - "**/*.component.ts"
  - "**/src/app/**/*.ts"
---

# Web interfaces

For every screen and component created or changed. When two rules pull apart, the order is
**accessibility, then clarity of the task, then convention, then looks**.

## Required, in any screen change

A change that breaks one of these is not done. "WCAG" is <https://www.w3.org/TR/WCAG22/>.

- **Text contrast** at least 4.5:1, or 3:1 for large text (WCAG 1.4.3); 3:1 for the parts of a
  control and the graphics needed to understand it (WCAG 1.4.11).
- **The native element:** `button` for an action, `a` for navigation, headings in order.
- **Every action works by keyboard** (WCAG 2.1.1), with focus visible (WCAG 2.4.7): an outline
  removed gets a replacement in `:focus-visible`.
- **Every form field has a label** (WCAG 3.3.2); a placeholder is extra text, not the label.
- **Images carry a text alternative**, empty when decorative (WCAG 1.1.1).
- **Colour is never the only signal** (WCAG 1.4.1).
- **`prefers-reduced-motion`** turns movement, scale and blur into an instant change or a short fade.
- **At 320 CSS px nothing scrolls sideways** (WCAG 1.4.10). Tables, maps and code may scroll inside
  their own box. Long unbroken text, such as an address, wraps (`overflow-wrap: anywhere`). Fix the
  width that overflows; `overflow-x: hidden` only hides it.
- **Text at 200% stays whole and usable** (WCAG 1.4.4).
- **The page holds still while it loads:** images with `width` and `height` or `aspect-ratio`, space
  reserved for late content (<https://web.dev/articles/cls>).
- **Controls stay put while the page is used:** an error message, a label that changes (Save →
  Saving…) and a number that updates keep what is around them where it was (reserved space, stable
  width, `font-variant-numeric: tabular-nums`).
- **A destructive action is confirmed or can be undone.**
- **Loading, empty, error and success** exist for every view that fetches or sends.
- **The project's colours, spacing, type and components.** A new token or component is proposed to
  the human first.
- **The more often it is used, the less it animates.** Keyboard navigation, command palettes, menus
  and constantly used lists change instantly. This beats every effect below.

## Read before planning or writing, when the change touches

The files are in `.claude/skills/screen-review/references/`, and each holds required items of its own.

| The change touches | Read |
|---|---|
| a form, a field, a password, an error message | `forms.md` |
| fetching, sending, loading, a saved copy, an empty state | `data.md` |
| animation, hover, anything that moves, an effect | `motion.md` |
| drag or swipe, a modal, a list, deleting, what has focus | `interaction.md` |
| spacing, alignment, colour, type, button labels, full-height areas | `layout.md` |
| a page open to the public | `public-page.md` |
| a price, a plan, a subscription, a countdown, a rating | `honesty.md` |

## Before saying it is done

Call the skill `screen-review` with the Skill tool: opening its file is not running it.
