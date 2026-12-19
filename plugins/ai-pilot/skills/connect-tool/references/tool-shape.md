---
name: tool-shape
description: Commands, options, output and exit codes of a connection tool
when-to-use: Choosing what the tool does and what it prints
keywords: command, help, json, output, tokens, exit code
priority: high
related: safety.md, templates/public-api.md
---

# Shape of a Tool

## Overview

The reader is usually another agent: it runs `--help`, picks a command, and pays for every line printed. Same options and exit codes in every tool, so it learns them once.

## Commands

- One command per action: `bun scripts/connect/<service>.ts <command> [words]`.
- Words after the command are what it acts on (a name, an id, a search text). Add an option only for something the request needs now.
- A command that takes an exact id needs a neighbour that finds it: `products <text>` gives the name `releases <product>` wants.

## Options

| Option | Effect |
|---|---|
| `--help` | Purpose, commands, options, exit codes, key needed. No request is sent |
| `--limit <n>` | Rows printed, 20 by default |
| `--json` | JSON instead of a table, same fields |
| `--apply` | Does the change; without it the command only describes it. Listed only if the tool changes something |

## Output

- Print the fields the task uses, not the whole answer. In the example, the raw answer for one product weighs about 11 KB; five columns are enough to choose a version.
- Table by default: one header line, one line per row. It costs fewer tokens than JSON, which repeats each field name.
- Data goes to the standard output; notes and errors go to the error output, so `--json` can be piped.
- Say when rows were left out. A silent cut reads as "that is all there is".
- A change prints what was created or changed, with its id, so it can be checked or undone.

## Exit codes

| Code | Meaning | What the caller does |
|---|---|---|
| 0 | Done, even with no result | Goes on |
| 1 | The service refused or does not know the item | Corrects the request, does not repeat it |
| 2 | Wrong usage or missing key, nothing sent | Corrects the command or asks for the key |
| 3 | No answer, rate limit or service down | Tries later; for a change, reads the state first |

## Errors

One line: the call, what happened, what to do next. Give the status and the service's own message, shortened; do not soften or guess a cause.

## Other kinds of services

A database, a server or a device keeps the same commands, options and codes. Call its official client (`psql`, `ssh`) from the tool instead of writing the protocol, pass words as separate arguments rather than inside a shell string, and connect with a read-only account when there is one.

→ Complete example: [public-api.md](templates/public-api.md)
