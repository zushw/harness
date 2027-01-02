---
name: screen-review
effort: medium
description: Checks a changed screen or component against the interface rules, one row of evidence per required item. Use before saying a screen change is done, when auditing or reviewing a diff that touches markup, styles or components, and when the human asks to review, check or polish a screen.
---

# Screen review

## Steps

1. **List the screen files the change touches**, from the diff.
2. **Read `.claude/rules/web-ui.md`**, and each file of `references/` whose subject the diff touches,
   by the table in that rule.
3. **Write one row per Required item the change touches**, with its evidence (the tool's output, or
   what was seen on screen) or "not checked". An automatic scan finds only part of the accessibility
   items: keyboard, focus and the text of errors are tried by hand.
4. **Report each Default item departed from** without a stated reason.
5. **Done** when every row has evidence or says "not checked", and no Required item is known broken.

## When NOT to use

- A change with no screen file: a server, a script, a document.
- To decide what a new screen looks like: that is `screen-prototypes`.

## What to load

The diff, the `web-ui` rule, and only the references its table names for this diff.
