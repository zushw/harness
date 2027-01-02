---
name: screen-prototypes
effort: medium
description: Draws two to three prototypes of a screen in Paper or Figma and waits for the human to pick one before any screen code is written, then compares the built screen with the pick. Use ALWAYS when a task creates a screen or redesigns one, in a web front end or an app, after understanding the task and before the plan.
---

# Screen prototypes

**Draw first, build after the pick.** Every new or redesigned screen gets **two to three**
prototypes in **Paper** or **Figma**, whichever is connected to the session.

## Steps

1. **State what the screen is for**: who uses it, the one thing they come to do, and the data it
   shows, taken from the real contract. Include the empty, loading and error states. Draw with the
   worst case the contract allows: the longest text, the most rows, the most unusual value.
2. **Read the existing screens and design tokens**, so the prototypes belong to this product.
3. **Draw two or three prototypes that differ in structure** — layout, order of the steps, what is
   shown first. Two colourings of one layout count as one.
4. **Present them side by side**, each with what it gains and what it costs, and a recommendation.
   **Stop and wait** for the pick.
5. **Record the pick** in the plan: the link to the chosen prototype and the changes asked for. It is
   part of the acceptance criteria, and its evidence is step 6, written beside it.
6. **Compare the built screen with the pick**, running, at 320 px and at desktop width: screenshots
   beside the prototype and the differences listed. Fix and compare again, three rounds at most,
   then show the human what still differs. A change of target is written in the plan when it
   happens. No browser in the session: the criterion is reported as not checked.

**Neither Paper nor Figma in the session:** say so and ask the human to connect one. Building
without prototypes, or with a sketch in another tool, happens only on their yes.

## When NOT to use

- A change that keeps the layout: a text, a field validation, a defect fix, a colour from the tokens.
- A project with no screens.

## What to load

The contract that feeds the screen, the closest existing screens and the design tokens.
