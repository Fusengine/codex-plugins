---
name: proof
description: Runs that show a connection tool works, fails cleanly and leaks nothing
when-to-use: Before reporting a tool as done
keywords: proof, check, wrong key, offline, secret scan
priority: high
related: access.md, safety.md
---

# Proof

## Overview

Run these on the real service, after the last edit, and put command, result and exit code (`echo $?`) in the report. Run the project's type check and linter on the new files too.

| # | Run | Expected |
|---|---|---|
| 1 | `--help` | Every command listed, code 0, no request |
| 2 | A real read | Rows you compared with the service's site or raw answer |
| 3 | The same with `--json` | Parses: `... --json \| bun -e 'console.log((await Bun.stdin.json()).length)'` |
| 4 | An item that does not exist | Code 1, one clear line |
| 5 | No network: `HTTPS_PROXY=http://127.0.0.1:9 bun scripts/connect/<service>.ts ...` (`HTTP_PROXY` for an `http://` address) | Code 3, after the retries |

With a key, add:

| # | Run | Expected |
|---|---|---|
| 6 | Without the key: `ACME_TOKEN= bun scripts/connect/acme.ts ...` | Code 2, the name and where to create it |
| 7 | With an invented key: `ACME_TOKEN=wrong-key-000 bun ...` | Code 1, the service's refusal, `wrong-key-000` nowhere in the output |

A value given on the command line wins over `.env`, so runs 6 and 7 do not touch the real key. Run 7 is the one place where a key is typed in a command, because it is invented.

With a command that changes something, add:

| # | Run | Expected |
|---|---|---|
| 8 | Without `--apply` | The exact change, and a read shows that nothing moved |
| 9 | With `--apply`, only if the request covers it or the service has a test account | The change, seen again with a read command |

If run 9 is not covered by the request, report the command as "dry run only, `--apply` not verified".

## Secret scan

Before the report, on the files you wrote:

- the project's own scanner if it has one (`package.json` scripts, pre-commit hooks, CI);
- else the search below, which never shows the value. If the key is only in the project's `.env`, the shell does not have it: re-read the files instead;
- `git status --short` shows no `.env`.

```bash
if [ -z "$ACME_TOKEN" ]; then echo "not checked: key not in this shell"
elif grep -rqFf <(printf '%s' "$ACME_TOKEN") scripts .env.example; then echo "LEAK"
else echo "clean"; fi
```

Re-read the help last: would an agent that has never seen this service pick the right command from it alone?
