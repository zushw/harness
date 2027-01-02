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
- **Every drag or swipe has a way by a single click or tap** (WCAG 2.5.7, 2.5.1); a keyboard
  alternative does not count for this one.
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
- **What moves on its own can be paused, stopped or hidden** when it sits beside other content:
  movement, blinking or scrolling that lasts over 5 seconds, and content that updates itself,
  however briefly (WCAG 2.2.2).
- **Nothing flashes more than three times in a second** (WCAG 2.3.1).

**Layout**

- **At 320 CSS px nothing scrolls sideways** (WCAG 1.4.10). Tables, maps and code may scroll inside
  their own box. Long unbroken text, such as an address, wraps (`overflow-wrap: anywhere`). Fix the
  width that overflows; `overflow-x: hidden` only hides it.
- **Text at 200% stays whole and usable** (WCAG 1.4.4).
- **The page holds still while it loads:** images with `width` and `height` or `aspect-ratio`, space
  reserved for late content (<https://web.dev/articles/cls>).
- **Controls stay put while the page is used:** an error message, a label that changes (Save →
  Saving…) and a number that updates keep what is around them where it was (reserved space, stable
  width, `font-variant-numeric: tabular-nums`).

**States and data**

- **Loading, empty, error and success** exist for every view that fetches or sends.
- **The interface reacts within 200 ms** (<https://web.dev/articles/inp>); a longer operation shows
  that it is running. Success is shown when the server confirms it.
- **A failed submission keeps what was typed**, and one click sends once.
- **A destructive action is confirmed or can be undone.**
- **The first screen waits only for what it shows,** and requests that do not depend on each other
  go out together.
- **A copy saved on the device is for display only:** the server decides access, logout and account
  switch erase it, and what depends on the date expires with it.
- **A view that fetches is tried on a slow network** (the browser's network throttling).

**Honesty**

- **Urgency, scarcity and proof are real:** a countdown, a stock count, a "was" price, a rating or a
  number of people comes from real data, and a deadline expires when it says so. In Brazil, false
  advertising is forbidden by art. 37 of the consumer code
  (<https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm>).
- **Before paying, the person sees** the amount charged, how often it renews and how to cancel, and
  cancelling is as easy as subscribing.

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
- When the item that had focus is removed, focus goes to a chosen place: the next item or the list
  (inference, from focus order, WCAG 2.4.3).
- An error message stays until it is dealt with; a passing notice pauses while the pointer or focus
  is on it.
- An empty state says what happened and offers the next step.
- A full-height section uses `min-height: 100svh`, which holds still when the browser bar hides.
- A password's requirements show while it is typed. Length and a blocklist of known passwords, not
  required symbols or digits: NIST SP 800-63B forbids composition rules and asks for 15 characters
  when the password is the only factor (<https://pages.nist.gov/800-63-4/sp800-63b.html>).
- A public page has a `<title>`, `og:title` and `og:image`, rendered on the server or at build time.

**Optimistic update** is the exception: only for an action that is reversible and rarely fails, with
rollback and a message. Payments and irreversible deletions wait for the server.

### Motion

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

## Before saying it is done

One row per **Required** item the change touches, with its evidence (the tool's output, or what was
seen on screen) or "not checked". An automatic scan finds only part of the accessibility items:
keyboard, focus and the text of errors are tried by hand.
