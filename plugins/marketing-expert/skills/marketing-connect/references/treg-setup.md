---
name: treg-setup
description: Getting Treg connected - detecting an existing server and its scope, the installer route, the guided route, token or browser sign-in, connecting accounts, the first read, repair
when-to-use: First connection, "connect my accounts", a treg tool that is missing or refused, or moving to another Treg team
---

# Treg Setup

Verified: 2026-12-19 for Codex, 2026-12-12 for the rest | Refresh: 30d | Sources: https://treg.to/llms.txt, https://learn.chatgpt.com/docs/extend/mcp, https://learn.chatgpt.com/docs/config-file/config-reference, https://github.com/openai/codex (tag `rust-v0.179.0`: `codex-rs/cli/src/mcp_cmd.rs`, `codex-rs/codex-mcp/src/rmcp_client.rs`; `codex-rs/arg0/src/lib.rs` at main), `codex mcp --help` 0.179.0, https://github.com/superdesigndev/treg (`src/treg/mcp.py`, `frontend/src/pages/TeamPage.vue`)

Treg (https://treg.to) holds the connections to the social accounts and serves them to Codex through one MCP server. Each user signs in with their **own** Treg account; this plugin ships no account, team or token. The plugin itself does not declare the server, so a user who does not want Treg sees nothing.

## Detect first

```bash
codex mcp list | grep -E '^(Name|treg) '
grep -nH '^\[mcp_servers\.treg' "${CODEX_HOME:-$HOME/.codex}/config.toml" .codex/config.toml 2>/dev/null
```

The first line gives the state, the second the file that holds the server; it prints table headers only, never a value. Run both from the folder where the work happens.

| Result | Meaning | Do |
|---|---|---|
| `Auth` is `OAuth` or `Bearer token` | Installed, sign-in configured | Go to "Connect the accounts"; `balance` proves that the sign-in is accepted |
| `Auth` is `Not logged in` | Installed, sign-in missing | "Sign in" |
| Found in the folder's `.codex/config.toml` only | Added for this folder only | Use it as it is; other projects do not see it |
| No `treg` line | Absent | "Add the server" |

Never add a second `treg`. When the name exists in both files, Codex merges them and the folder's file wins, so a second one would change the first. Codex reads the folder's file only in a trusted project.

## Add the server

**Through the marketplace installer.** Run the marketplace's `setup.sh` (`setup.ps1` on Windows) and tick `treg` in the list of MCP servers; it is not ticked by default. The installer adds it to the user's `config.toml`, for every project, and offers to enter a Treg token.

**Guided, from a session:**

```bash
codex mcp add treg --url https://treg.to/mcp/
```

This writes `[mcp_servers.treg]` to `~/.codex/config.toml`, for all the user's projects, and opens the browser sign-in straight away when Codex detects that the server offers one. Any agent can then use the `mcp__treg__*` tools. If they do not appear in the running session, start a new one.

With a token instead of the browser, name the variable and nothing else:

```bash
codex mcp add treg --url https://treg.to/mcp/ --bearer-token-env-var TREG_TOKEN
```

Either command gives this table, without the last line for the browser route:

```toml
[mcp_servers.treg]
url = "https://treg.to/mcp/"
bearer_token_env_var = "TREG_TOKEN"
```

Never run Treg's own command-line installer (`curl ... | sh`), even though Treg's page proposes it to local agents: the MCP server needs nothing on the machine.

## Sign in

| | Browser sign-in | Token |
|---|---|---|
| How | `codex mcp login treg` | Entered in the marketplace installer |
| Who does it | The user, in the browser | The user, in the terminal, in a masked field |
| Team | Picked at sign-in | A team token carries its own team |
| Stored | By Codex | `TREG_TOKEN` in `~/.codex/.env`; `config.toml` only names the variable |
| Fits | Most users | Machines without a browser |

Treg's documentation and its public metadata both state that the server takes OAuth or a bearer header. Neither sign-in was run from Codex for this page.

- The user creates a token on treg.to, Team, API Keys tab.
- A token is **never pasted in the chat** and never written in a project file, a command line or `marketing/accounts.md`. If a user pastes one, do not repeat or use it: ask them to revoke it on treg.to and create another.
- While `bearer_token_env_var` is set, `codex mcp add` does not start a browser sign-in, and a rejected token shows as a failed connection. To replace it, the user edits `TREG_TOKEN` in `~/.codex/.env`, then restarts Codex. The agent does not open that file.
- Codex loads `~/.codex/.env` when it starts, so a session older than the token does not have it. If the variable is missing or empty, Codex reports it by name and the connection fails.
- Ticking `treg` in the installer again rewrites its whole table in `config.toml`. To switch between browser and token, the user sets or deletes `TREG_TOKEN` in that file, then runs the installer again; or runs `codex mcp remove treg` and adds the server by the other route. This does not touch the accounts connected on treg.to. It does drop the approval rules of [supervised mode](supervised-mode.md): put them back before any write.
- **What a token adds.** With `TREG_TOKEN` in the environment, the agent can also reach Treg's HTTP address, for the two things the MCP server does not do: sending a video file to YouTube, and putting a local image or video (30 MB at most) on a temporary public address for Instagram, Facebook or Postiz. A user signed in by browser can add the variable to `~/.codex/.env` and leave the server as it is. Only catalogued ids, and the token passed through standard input, as in [publish-youtube.md](../../marketing-organic-social/references/publish-youtube.md) and [publish-meta.md](../../marketing-organic-social/references/publish-meta.md). Read in Treg's source, not tested.
- If the browser does not open from the agent, give the user the one line to type. `codex mcp login treg --no-browser` prints the address instead and accepts the callback address in return, for a remote machine: the user does both in their own terminal, and neither address goes into a report or a file.

## Connect the accounts

Done by the user on treg.to, one account after the other, choosing the level on each:

1. Say which level the planned work needs ([connection-levels.md](connection-levels.md)). Treg proposes the broadest; since the agent acts on request, the level is the real limit.
2. Meta's consent screen names the application "Crewlet": it belongs to the same company as Treg.
3. For Facebook, the user picks the Page; for Instagram, a professional account is required.
4. To measure results (`marketing-tracking`), also connect `google-analytics`, and `google-tag-manager` if the site uses it. Analytics is read by property: note its numeric id in `marketing/accounts.md`.

## First read

1. `balance`: team name and credit. `my_tools`: the connected tools.
2. One free read per account, for example `youtube.youtube.channel.profile`, `tiktok.tiktok.user.profile`, `linkedin.linkedin.user.profile`, `meta-ads.accounts`. Show name, id and level found.
3. Write `marketing/accounts.md` from its [template](templates/accounts.md): names, ids and levels, never a token, a key or a sign-in address.
4. If the folder is a git repository, propose adding `marketing/` to `.gitignore`: it holds account ids, figures and captures. Do it if the user agrees; if files are already tracked, say so, since ignoring does not remove them from the history.

The user's connected accounts are free to call. New Treg teams start with a small credit; public data is paid from the prepaid balance ([acting-on-request.md](acting-on-request.md), "Paid reads").

## Repair

| Symptom | Likely cause | Fix |
|---|---|---|
| No `mcp__treg__` tool | Server absent, or session older than the setup | "Detect first", then a new session |
| `Not logged in` | Sign-in missing or expired | `codex mcp login treg` |
| Failed to connect, token set | Variable not loaded, or token refused | Restart Codex; if it still fails, the user replaces the token ("Sign in") |
| Missing scope or permission | Level too low | Connect the account again with the level needed |
| Page or account empty | Facebook Page not picked, or Instagram account not professional | Fix on treg.to |
| `insufficient_balance` | Credit used up | Give the link returned by Treg; the user decides |
| Error about an API version | Connector out of date | [platform-coverage.md](platform-coverage.md), "Caps and dates" |
