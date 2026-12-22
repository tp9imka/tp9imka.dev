---
title: Agent security
order: 4
tag: security
summary: The rules live in code, not in the prompt. Every tool call passes an allowlist, message text is treated as data, and the merge guard refuses when it can't read the state.
src: [sec-inbox, sec-merge-guard, sec-rasp, sec-persona]
published: true
---

## The problem

An inbox agent reads messages from anyone, and it can send. A prompt that says "be careful" is not a control.

## What it blocks

- Any tool that is not on the list. A hook runs before every tool call, and every decision is logged.
- Reading outside its folder, and free shell commands. Both were tried in a live run, both were refused.
- Orders hidden in a message. Message text is data.
- Sending on its own outside a one-to-one chat. Checked in two places in code.
- A merge when the checks can't be read. No answer counts as no.

## Related work

I designed an assistant that joins end-to-end encrypted groups as a visible member, with its own key and read-only tools. On mobile, runtime protection that looks for the act of hiding, not for the name of a tool.
