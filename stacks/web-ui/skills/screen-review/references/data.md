# Fetching and sending data

"WCAG" is <https://www.w3.org/TR/WCAG22/>. A **Required** item left broken means the change is not done;
departing from a **Default** one is said, with the reason.

## Required

- **The interface reacts within 200 ms** (<https://web.dev/articles/inp>); a longer operation shows
  that it is running. Success is shown when the server confirms it.
- **The first screen waits only for what it shows,** and requests that do not depend on each other
  go out together.
- **A copy saved on the device is for display only:** the server decides access, logout and account
  switch erase it, and what depends on the date expires with it.
- **A view that fetches is tried on a slow network** (the browser's network throttling).

## Default

- An empty state says what happened and offers the next step.

**Optimistic update** is the exception: only for an action that is reversible and rarely fails, with
rollback and a message. Payments and irreversible deletions wait for the server.
