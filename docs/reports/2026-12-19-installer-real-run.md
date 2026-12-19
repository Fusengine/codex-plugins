# Real run of the installer, commit 11b71716

Date: 2026-12-19. Codex CLI: 0.179.0. Commit: `11b71716` (parent `05c2132d`), exported with `git archive`.

**Result.** The installer exited 0 in all five scenarios. After each one, `codex features list` and `codex mcp list` also exited 0. No key written by setup stays in `config.toml`, and tables written by the user are unchanged.

## Conditions

- The real interactive installer, driven through a pseudo-terminal with `expect`, without `--skip-env`.
- Environment: `env -i`, explicit `PATH`, throwaway `HOME` and `CODEX_HOME`, printed and checked before each command.
- Only fake keys (`FAKE-*`). No `auth.json`, no login, no model call, no Docker.
- The real home was not touched: the listing of `~/.codex` before and after shows no difference.

## Scenarios

| Scenario | Start | Answers |
|---|---|---|
| A | Empty home | Enter everywhere, Treg ticked with an empty key, four fake keys typed |
| B | Home installed by v1.0.85 with Enter and fake keys | 11b71716 over it, same repo path |
| C | Result of B | 11b71716 a second time |
| E | A user's home with their own MCP tables | Enter everywhere |
| F | Same as E, with `[approval_policy.granular]` | Enter everywhere |

There is no scenario D in this run.

### A. Fresh home

- `approval_policy`: `on-request` (preselected), `never` and skip are offered; `untrusted` never appears on screen. Written: `"on-request"`, one line.
- `multi_agent = true`: absent.
- Keys: 0 fake key in `config.toml`. `.env` has mode 600 and holds `CONTEXT7_API_KEY`, `EXA_API_KEY`, `MAGIC_API_KEY` and `GEMINI_DESIGN_API_KEY`. The terminal shows the keys as they are typed at the prompt.
- MCP: 12 servers selected, 12 tables, none duplicated. Treg has only its `url`, with no `bearer_token_env_var`, because no token was given.
- No backup: there was nothing to back up.

### B. Upgrade from v1.0.85

| | Before | After |
|---|---|---|
| `codex features list` / `codex mcp list` | exit 1 / 1: Codex refuses the file | exit 0 / 0 |
| `approval_policy` | `"untrusted"` | `"on-request"` |
| `multi_agent = true` | present | absent |
| Fake keys in `config.toml` | 4 | 0 |

- The four keys moved to `.env` (mode 600) with the same values.
- The 2 new backup files and the terminal log hold no key. A backup still holds `multi_agent = true`, because it is taken before that edit.
- v1.0.85 made no backup, so old backups could not be compared.

### C. Second run

- `config.toml` and `.env` are byte-identical to before the run.
- One new timestamped backup; no key in any backup; no duplicated table.

### E. A user's own configuration

Before the run, the file was valid and held: an own `context7` table with a key in `args`, an own `memory` server, an `exa` table as v1.0.85 wrote it plus two extra settings, `approval_policy = "never"` and `sandbox_mode = "workspace-write"`.

- `context7` and `memory`: byte-identical, shown unticked as `[already configured by you]`.
- `exa`: its key moved to `.env` (compared on its last 4 characters), `http_headers` became `env_http_headers`. `startup_timeout_sec` and the `approval_mode` of `tools.web_search_exa` were kept.
- `approval_policy` and `sandbox_mode`: kept.
- The key in the `args` of `context7` stays in `config.toml` and in each backup. This is expected: the table belongs to the user. It does not appear in the terminal log.

### F. Granular approval policy

- `[approval_policy.granular]`: byte-identical, no `approval_policy` line added. Screen: "approval_policy is set as a table (granular): kept as it is, not asked again".
- Control: without its `rules` field and with an unknown field, Codex exits 1 ("missing field `rules` in `approval_policy`"). Codex does validate this table.
- MCP tables, `exa` key and `sandbox_mode`: same result as E.

### All scenarios

- 0 string shaped like a real key (`sk-`, `ghp_`, `AKIA`) in the terminal logs.
- 0 `auth.json` under the run folder.
- Each scenario passed on the first attempt.

## Not verified

- A connection to Treg with a real account.
- The MCP servers themselves: the real `npx` servers were not started and used.
- Windows and PowerShell.
- The published version installed from GitHub: this run used an export of the commit.

Open points of the installer: [roadmap](../roadmap.md#next).
