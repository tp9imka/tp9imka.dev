---
title: The QA-fix loop
order: 2
tag: qa
summary: Every test verdict belongs to one exact version of the code. A new commit cancels it, and the merge gate checks that the versions match.
src: [qa-sha]
published: true
---

## The problem

A test result for old code is worse than no result, because it looks like proof.

## What it blocks

- A second ticket for the same bug. Reports are compared and merged.
- A pass from an older version. The verdict names the commit, and a new push cancels it.
- A merge without proof. The gate reads the result for this exact version, or it refuses.

## What broke

A pass from an earlier version used to sit next to new code and look current. Now the verdict names its commit, so an old pass can't count for new code.
