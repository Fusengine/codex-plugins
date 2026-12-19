---
name: supervised-mode
description: Option for users who want to approve each action - approval rules, a separate publishing connection, read-level connections, a Treg team policy, and the exact limits of each
when-to-use: Only when the user asks to approve publications, ad changes or reads before they happen
---

# Supervised Mode (Option)

Verified: 2026-12-19 for Codex, 2026-12-12 for the rest | Refresh: 30d | Sources: https://learn.chatgpt.com/docs/extend/mcp, https://learn.chatgpt.com/docs/config-file/config-reference, https://learn.chatgpt.com/docs/agent-approvals-security, https://github.com/openai/codex (tag `rust-v0.179.0`: `codex-rs/core/src/mcp_tool_call.rs`, `codex-rs/codex-mcp/src/mcp/mod.rs`; `codex-rs/rmcp-client/src/oauth.rs` at main), https://developers.facebook.com/documentation/development/permissions, https://github.com/superdesigndev/treg (`src/treg/mcp.py`, `src/treg/domain/governance/access.py`, `frontend/src/pages/TeamPage.vue`)

Off by default. Set it up only when the user asks for it, and record `Mode: supervised` in `marketing/accounts.md`. The default is [acting on request](acting-on-request.md).

In this mode the agent shows the [action record](templates/action-record.md) as a preview, waits for an explicit yes to that block, then acts. Any edit means a new preview. A refused prompt ends the action: report it and look for no other route.

## The layers, strongest first

| Layer | Enforced by | Limit |
|---|---|---|
| 1. Read levels at connection | The platform | Some levels are wider than their name ([connection-levels.md](connection-levels.md)) |
| 2. Team policy on `graph.facebook.com` | Treg, for every role, owner included | Set by a team admin. Effect on a live call not tested |
| 3. Publishing accounts in a second team, behind `treg-publish` | Treg and the platform | Depends on two sign-ins living side by side: unverified |
| 4. Approval rules | Codex | Below |
| 5. Preview and go | Nothing: guidance | The agent follows it |

Layer 4 is enough to approve each action, **provided the session asks for approvals** (below). Layers 1 to 3 add protection if a rule is removed or answered by something else.

## Approval rules

Merge [config-approval-rules.toml](templates/config-approval-rules.toml) into the `config.toml` that declares each server; keep every key already there. Treg sends reads and writes through the same tools, `call` and `call_media`, and an approval rule names a tool, not its parameters, so **reads prompt too**.

**The rules must cover every place where the server is usable:**

| Where the server is declared | File for its rules |
|---|---|
| User: usable in all projects | `~/.codex/config.toml`, applied to every project on the machine |
| Folder: usable in one project | That folder's `.codex/config.toml`, read in a trusted project |

For a user-level `treg`, rules in the marketing folder alone leave every other project without them. Show the user the lines for their user file and let them add these lines, or add them when the user asks for exactly that. Then start a new session. To check, read only the headers and the rules, since the file can hold secrets:

```bash
grep -nE '^\[mcp_servers\.|approval_mode|^(approval_policy|sandbox_mode)' ~/.codex/config.toml
```

If `approval_mode = "prompt"` is missing under `[mcp_servers.treg.tools.call]` or `[mcp_servers.treg.tools.call_media]`, and no `default_tools_approval_mode = "prompt"` on the server covers both, refuse writes in this mode and say which line is missing.

What the rules do and do not do, read in the source of Codex 0.179.0, not run:
- **They do not hold with full access and approvals off.** With approval policy `never`, `prompt` is approved without asking when the sandbox gives full disk access (`danger-full-access`, or `--dangerously-bypass-approvals-and-sandbox`), and the call is denied otherwise. Supervised mode needs `approval_policy = "on-request"` and an interactive session. If the session runs without approvals, refuse writes in this mode and say why.
- With `prompt`, an answer covers one call: it is not remembered for the session. A tool set to `approve` never prompts.
- A `PermissionRequest` hook, or `approvals_reviewer = "auto_review"`, can answer for the user. Keep `approvals_reviewer = "user"`.
- Where the prompt of a background sub-agent appears was not verified. If a call comes back denied, report it and do not try again.
- An agent that can edit files or run commands can change the file or reach a platform another way, most easily with full access. Use the `workspace-write` sandbox here.

Coverage of the ad servers: the rules prompt on every tool of the Meta, TikTok and Google servers, reads included. `default_tools_approval_mode = "writes"` would let the reads through, but relies on each vendor marking its tools as read-only, which was not checked.

## Separate publishing connection

In the marketing folder's `.codex/config.toml` (trusted project, kept out of git):

```toml
[mcp_servers.treg-publish]
url = "https://treg.to/mcp/?entry=publish"
```

```bash
codex mcp login treg-publish   # from that folder
```

The approval rules are in place **before** this step, not after a failed check. Then:
1. The user creates a second Treg team, connects there only the accounts to publish from, and picks that team at sign-in. Accounts in the first team are connected again with the read level.
2. Call `balance` on both servers: two different teams must appear.
3. Use `treg` for read ids only, `treg-publish` for the rest.

Codex stores a sign-in under the server's name and its address, so the two stay apart; the query string also keeps the addresses distinct. Both addresses answer "sign-in required" (HTTP 401, 2026-12-19). **Unverified:** that a full sign-in works through it and that both stay separate. Do not set `bearer_token_env_var = "TREG_TOKEN"` on both: one token is one team.

If `balance` shows the same team twice, remove `treg-publish` and keep a single connection. LinkedIn is then connected on it: it has a single write level, so there is no read level to raise. The approval rules are the only enforced protection in that case; tell the user.

## Team policy

Closes the gap left by Meta's read levels. On treg.to, Team, Policy tab (team admins), two blocks, each with "Block":

| Host | Method |
|---|---|
| `graph.facebook.com` | `POST` |
| `graph.facebook.com` | `DELETE` |

Treg applies these rules to everyone in the team, owner included, and also matches a request that asks for the method through an override header or parameter. Only on a team that never publishes to Facebook: the rules also block wanted posts. They do not cover `graph.instagram.com`, where Instagram Login connections go.

To prove it, with the user's go, attempt a harmless Meta `POST`: the refusal must say "blocked by a policy rule". A refusal by Meta proves nothing about the rule.

## Leaving supervised mode

At the user's request: the user removes the rules from the file that holds them, then set `Mode: on request` in `marketing/accounts.md`. The other layers can stay.
