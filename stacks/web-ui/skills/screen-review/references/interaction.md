# Gestures, modals, lists and focus

"WCAG" is <https://www.w3.org/TR/WCAG22/>. A **Required** item left broken means the change is not done;
departing from a **Default** one is said, with the reason.

## Required

- **Every drag or swipe has a way by a single click or tap** (WCAG 2.5.7, 2.5.1); a keyboard
  alternative does not count for this one.
- **A result that appears without moving focus is announced** by a live region that was already in
  the page (WCAG 4.1.3).
- **A modal keeps focus inside, closes on Escape and gives focus back:** the project's dialog
  component, or `<dialog>` with `showModal()`.
- **A destructive action is confirmed or can be undone.**

## Default

- Touch targets of 44×44 px (WCAG 2.5.5), never under 24×24 (WCAG 2.5.8, which lists exceptions).
- Frequent actions in sight, the rest grouped; destructive ones apart.
- When the item that had focus is removed, focus goes to a chosen place: the next item or the list
  (inference, from focus order, WCAG 2.4.3).
