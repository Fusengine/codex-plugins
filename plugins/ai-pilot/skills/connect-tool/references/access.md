---
name: access
description: Where a key lives, how the tool reads it, what to say when it is missing
when-to-use: The service asks for a key, a token or a password
keywords: key, token, environment, keychain, env example, missing key
priority: high
related: safety.md, proof.md, templates/with-key.md
---

# Access

## Overview

The tool reads its key from one environment variable and nowhere else. Where the value is stored is the user's choice, so the tool never changes when the storage does.

## The variable

- Use the name the service's documentation gives (`STRIPE_SECRET_KEY`); else `<SERVICE>_TOKEN`. Look in `.env.example` first: the project may already have one.
- Ask for the smallest permission that covers the commands: a read-only key for a read-only tool.

## Where the value is stored

| Storage | For | How the tool gets it |
|---|---|---|
| `~/.codex/.env` | One user, every project | Codex loads it when it starts and hands it to the agent's shell, unless `[shell_environment_policy]` in `config.toml` filters the name; restart Codex after adding a key. The agent never opens, prints or writes this file |
| `.env` of the project | One project | Bun loads it from the folder the command runs in. `git check-ignore .env` must print `.env`; if not, add it to `.gitignore` before any key goes in |
| macOS keychain | No file on disk | `ACME_TOKEN="$(security find-generic-password -s ACME_TOKEN -w)" bun scripts/connect/acme.ts ...` |
| Linux secret service | No file on disk | `ACME_TOKEN="$(secret-tool lookup service ACME_TOKEN)" bun scripts/connect/acme.ts ...` |

Users store the value themselves, in their own terminal, because it must not pass through the chat. Both commands ask for it without showing it:

```bash
security add-generic-password -U -a "$USER" -s ACME_TOKEN -w    # macOS
secret-tool store --label='ACME_TOKEN' service ACME_TOKEN       # Linux
```

`.env.example` is committed, with names and no value:

```ini
# Read-only token of scripts/connect/acme.ts, created at https://acme.example.com/settings/tokens
ACME_TOKEN=
```

## What must not happen

- The value written in a command, even for a trial: it stays in the shell history and in the session. `curl -H "Authorization: Bearer $ACME_TOKEN"` is no better, since other processes can read a program's arguments. Call through the tool.
- The value in the address. Use the header the documentation gives. If the service only takes it in the address, add it inside the tool and never print that address.
- `printenv`, `cat .env`, or Bun's `verbose` request log (`BUN_CONFIG_VERBOSE_FETCH`), which shows the headers. To know whether a key is there: `test -n "$ACME_TOKEN" && echo present`.
- Plain `http://` with a key, except towards the machine itself.
- A redirect that carries the key to another address: with a key, a redirect is an error to look at.
- An error message of the service that repeats the key: mask it before printing.

The shared files do the last two.

## When the key is missing

Do not search the disk for it and do not ask for its value. Stop before any request, exit with code 2, and report three things:

1. the exact variable name;
2. the page where the user creates it, with the permission to tick;
3. the line to add, and the file to add it to.

> Missing key `ACME_TOKEN`. Create it at https://acme.example.com/settings/tokens with the permission "read tickets", then add `ACME_TOKEN=<value>` to `~/.codex/.env` and restart Codex.

Meanwhile, finish what does not need it: the tool, its help, the missing-key run.

## When the key is refused

Status 401 means the key is wrong or expired; 403 usually means it lacks a permission. Say which one, with the page where it is fixed. Never try another key found elsewhere.

→ Complete example: [with-key.md](templates/with-key.md)
