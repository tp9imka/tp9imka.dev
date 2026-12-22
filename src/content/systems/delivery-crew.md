---
title: The delivery crew
order: 1
tag: crew
summary: A crew of AI agents writes, reviews and tests code. A person approves. Plain code, not a model, decides which agent wakes up and when.
src: [crew-roster, crew-sweep]
published: true
---

## The problem

One person's attention, several agents, and a codebase that never stops changing.

## What it blocks

- Waking an agent when nothing changed. Plain code looks at the open pull requests and remembers which version was already reviewed.
- Waking the same agent twice for the same version.
- Endless retries. After three failing versions of the same change, the lead agent decides if it is stuck.
- A merge without a person. Agents do the work, a human approves it.

## What I learned

The scheduler makes no model calls. I spend models on judgement, not on checking whether something changed.

## What broke

Four quick approvals landed on a change that did not even compile. I dismissed all 41 open approvals the crew had given and changed the rule: a failing or unfinished check means no approval.
