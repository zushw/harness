---
paths:
  - "**/*.{html,css,scss,sass,less}"
  - "**/*.{tsx,jsx,vue,svelte}"
  - "**/*.component.ts"
---

# Web interfaces

Applies to every screen and component created or changed. When two rules pull apart, the order is
**accessibility, then clarity of the task, then convention, then looks**.

## Required

A change that breaks one of these is not done. "WCAG" is <https://www.w3.org/TR/WCAG22/>.

**Accessibility**

- **Text contrast** at least 4.5:1, or 3:1 for large text (WCAG 1.4.3); 3:1 for the parts of a
  control and the graphics needed to understand it (WCAG 1.4.11).
- **The native element:** `button` for an action, `a` for navigation, headings in order.
- **Every action works by keyboard** (WCAG 2.1.1), with focus visible (WCAG 2.4.7): an outline
  removed gets a replacement in `:focus-visible`.
- **Every form field has a label** (WCAG 3.3.2); a placeholder is extra text, not the label.
- **Images carry a text alternative**, empty when decorative (WCAG 1.1.1).
- **An error is explained in words**, tied to its field (`aria-invalid`, `aria-describedby`):
  "Something is missing after the @, such as .com" (WCAG 3.3.1).
- **Colour is never the only signal** (WCAG 1.4.1).
- **A result that appears without moving focus is announced** by a live region that was already in
  the page (WCAG 4.1.3).
- **A modal keeps focus inside, closes on Escape and gives focus back:** the project's dialog
  component, or `<dialog>` with `showModal()`.
- **`prefers-reduced-motion`** turns movement, scale and blur into an instant change or a short fade.

**Layout**

- **At 320 CSS px nothing scrolls sideways** (WCAG 1.4.10). Tables, maps and code may scroll inside
  their own box. Fix the width that overflows; `overflow-x: hidden` only hides it.
- **Text at 200% stays whole and usable** (WCAG 1.4.4).
- **The page holds still while it loads:** images with `width` and `height` or `aspect-ratio`, space
  reserved for late content (<https://web.dev/articles/cls>).

**States and data**

- **Loading, empty, error and success** exist for every view that fetches or sends.
- **The interface reacts within 200 ms** (<https://web.dev/articles/inp>); a longer operation shows
  that it is running. Success is shown when the server confirms it.
- **A failed submission keeps what was typed**, and one click sends once.
- **A destructive action is confirmed or can be undone.**

**Consistency**

- **The project's colours, spacing, type and components.** A new token or component is proposed to
  the human first.

## Weighs the most

- **The more often it is used, the less it animates.** Keyboard navigation, command palettes, menus
  and constantly used lists change instantly. This beats every effect below.
- **The system does what it can work out:** a postcode fills the street, a known value is not asked
  again. The filled field stays editable, and a failed lookup leaves it usable by hand.
- **Accept untidy input when the meaning is certain** (spaces and punctuation in a phone number),
  and show it formatted. An ambiguous value, such as money or a date in an unknown format, is asked
  about, not guessed. The server validates it all the same.
- **Follow the convention** the person already knows from other products.
- **Proximity shows the group:** less space inside a group, more between groups.

## Default

Follow these; departing from one is said, with the reason.

- Content shares two or three alignment edges, from one spacing scale.
- One family of grey; text under the large size at weight 400 or more.
- One highlight per screen or block, and the main action large and near where the person is.
- Touch targets of 44×44 px (WCAG 2.5.5), never under 24×24 (WCAG 2.5.8, which lists exceptions).
- Frequent actions in sight, the rest grouped; destructive ones apart.
- Short button labels, allowed to wrap rather than overflow.
- Information formatted for reading, and real progress shown ("step 3 of 4").
- Overlapping elements fade as one group (`opacity` on the parent).
- Animation of `transform` and `opacity`; `filter: blur` on small elements only.
- A public page has a `<title>`, `og:title` and `og:image`, rendered on the server or at build time.

**Optimistic update** is the exception: only for an action that is reversible and rarely fails, with
rollback and a message. Payments and irreversible deletions wait for the server.

## Optional effects

Only when asked for or when the design has them: a pulse on save, an element that grows into its
detail view, a blurred cross-fade between icons, elastic resistance past an edge, a wipe reveal, a
slashed zero in codes. Use the animation library the project already has; one effect does not earn a
dependency.

## Before saying it is done

One row per **Required** item the change touches, with its evidence (the tool's output, or what was
seen on screen) or "not checked". An automatic scan finds only part of the accessibility items:
keyboard, focus and the text of errors are tried by hand.
