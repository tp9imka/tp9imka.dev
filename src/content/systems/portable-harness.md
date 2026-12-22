---
title: The portable harness
order: 5
tag: harness
summary: One knowledge base and one set of rules travel with me across machines and six agent tools.
src: [harness]
published: true
---

## The problem

Several machines and six agent tools, each with its own settings and memory. Rules that live in one tool die with it.

## What it blocks

- Rules that drift apart. One git repository holds them, with a thin adapter per tool.
- Memory that overwrites memory. Each machine keeps its own notes, and a scan folds the useful ones into a shared wiki.

## Outcome

Six tools, one rule set. A new laptop is a conversation, not a weekend.

## What broke

Checking a long command every 30 seconds used 7.03M input tokens in 33 checks, almost all of them cached. Now a long command wakes the agent once, when it ends.
