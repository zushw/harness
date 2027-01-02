---
name: engagement-design
effort: medium
description: Designs features meant to bring people back or to make them buy, sorted by how much harm each can do. Use when a task adds or changes a streak, reward, ranking, reminder, countdown, plan or price presentation, onboarding progress or share card, or when the human asks how to improve retention or conversion. Before the plan.
---

# Engagement design

A principle is proposed only when it helps the person reach what they came to do. Each is a guess
about behaviour until this product measures it.

## Steps

1. **Say what the person is trying to do** and what the business wants, each in one sentence.
2. **Pick from the tables below**, starting from the first group. Each pick says what the person
   gains; one with nothing to say there is dropped.
3. **Check every pick against the limits.**
4. **Propose to the human** and stop: the pick, what it costs to build, what could go wrong, and how
   it will be measured — cancellations, complaints and refunds beside conversion.

## Limits

- Deadlines, stock, "was" prices, ratings and counts of people come from real data. In Brazil false
  advertising is forbidden (art. 37, <https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm>).
- The amount charged, the renewal and the way to cancel are plain before paying.
- A notification is sent to who asked for it, and stops in one step.
- Money is not tied to chance. In Brazil, paid random boxes are forbidden in games aimed at children
  or adolescents (Lei 15.211/2025, art. 20,
  <https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm>).
- A product that minors may use takes nothing from "Care" without the human deciding it.

## Help the person

| Principle | Building it |
|---|---|
| Making it their own (IKEA effect) | personalisation early, in onboarding |
| A stated commitment | save the goal and show progress against it |
| Fresh start | messages timed to a new week or month |
| Social currency | a shareable image made from their own numbers |
| Identity | a label earned after consistent actions |

## Only when true

| Principle | Building it |
|---|---|
| A head start (endowed progress) | the account is born with the progress it shows |
| Social proof | real ratings, aggregated and cached |
| Deadline | comes from the server and really expires |
| Price anchoring | the struck price was really charged |
| Price per day | the amount actually charged is shown beside it |
| Scarcity | the balance is debited atomically |

## Care

Each ships with a pause or a way out.

| Principle | Building it |
|---|---|
| Streak (loss aversion) | the person's time zone, a warning before it expires, a way to freeze it |
| Reminder | scheduled job, time zone, opt-in and opt-out |
| A creature that needs care | state that decays, computed when read |
| Ranking | weekly cycles, so a newcomer has a chance |
| Decoy plan | plans configured on the server, every one honestly priced |
| A gift first (reciprocity) | credited once |
| Surprise reward, free | drawn on the server, logged, limited per day |

## Do not propose

- A random reward that is paid for.
- "One move left, buy more": it sells to the frustration of nearly finishing.
- Blurred likes or answers sold back: curiosity used as a lock. If the human decides to have it, the
  hidden data never reaches the device, because a blur in CSS leaks it.

## When NOT to use

- A screen that neither sells nor works to bring people back: an internal or administrative system.
- A change to such a feature that leaves its mechanics alone: a text, a colour, a defect fix.

## What to load

The feature's contract, how it is measured today, and the `web-ui` rule when it is installed.
