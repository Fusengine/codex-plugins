# Real run of the installer: unchecked MCP servers, commit d736474d

Date: 2026-12-19. Codex CLI: 0.179.0. Commit: `d736474d`, exported with `git archive`.
Follows the run made for v1.0.87: [2026-12-19-installer-real-run.md](2026-12-19-installer-real-run.md).

**Result.** A server left unchecked has no table in `config.toml` after the run. Tables written by the user stay. In all nine scenarios the installer exited 0, then `codex features list` and `codex mcp list` exited 0.

## Conditions

- The real interactive installer, driven through a pseudo-terminal with `expect`, without `--skip-env`.
- Environment: `env -i`, explicit `PATH`, throwaway `HOME` and `CODEX_HOME`, printed and checked before each command.
- Only fake keys (`FAKE-*`). No `auth.json`, no login, no model call, no Docker.
- `codex mcp add --url` was not used. The user's tables were written by hand or with `codex mcp add <name> -- <command>`.
- The real home was not touched: the listing of `~/.codex` is identical before and after.

## Scenarios

A to E run one after the other on the same home. F to I each use their own.

| Scenario | Action | Result |
|---|---|---|
| A | Fresh home: defaults, Treg ticked with an empty key, four fake keys typed | 12 tables; keys in `.env` only |
| B | Over A, Enter everywhere | `config.toml` and `.env` byte-identical; Treg still checked |
| C | Over B, uncheck `exa`, `memory` and `treg` | The three tables and their sub-tables are gone; `.env` byte-identical |
| D | Over C, Enter everywhere | Byte-identical; the three stay unchecked and absent |
| E | Over D, uncheck everything, then Enter twice | 0 MCP table, 0 box checked on the next run |
| F | Ctrl-C at the server list | MCP tables and `.env` unchanged; the run continues |
| G | Upgrade with Enter from v1.0.85, and from v1.0.87 | Same 11 servers before and after, in both cases |
| H | A user's own `memory` and `exa`, everything else unchecked | The user's two tables are kept, the 9 others removed |
| I | `exa` holds another key than `.env` | Checked: nothing overwritten. Unchecked: removed, key kept in a backup |

### C. What the screen says

"Removed from config.toml (unchecked; a key already moved to .env stays there): memory, exa, treg". `codex mcp list` no longer lists any of the three.

### E. Everything unchecked

The four keys stay in `.env`. The other settings stay (`approval_policy`, plugins, hooks state).

### G. Upgrades

| | From v1.0.85 | From v1.0.87 |
|---|---|---|
| Codex before the upgrade | refuses the file (exit 1) | accepts it (exit 0) |
| `config.toml` after | `untrusted` becomes `"on-request"`, `multi_agent = true` removed, 4 clear keys moved to `.env` with the same values | byte-identical |
| Fake keys in `config.toml` after | 0 | 0 |

The three backups made during the upgrade from v1.0.85 hold no key.

### H. A user's own tables

`memory` was added with `codex mcp add`, which wrote it inside setup's markers. `exa` was written by hand. The screen names both before the list: "MCP servers already configured by you, kept as is: memory, exa". Their lines are identical after the run.

The first attempt unchecked the wrong boxes. The test driver counted the two user's servers, which are not in the list. The driver was corrected and the scenario run again from a new home.

### I. Two different keys

- **`exa` checked:** the table and `.env` keep their own values. The screen names `EXA_API_KEY` and says that nothing was overwritten. No other server was added, because the list shows the current state of the file.
- **`exa` unchecked:** the table is removed and `.env` keeps its value. The screen names the timestamped backup that holds the key of the table. That file exists at the end of the run, with mode 600.
- The run leaves three distinct backup files, all with mode 600: `config.toml.bak` and two timestamped ones.

### All scenarios

- `.env` has mode 600; no duplicated table.
- 0 string shaped like a real key (`sk-`, `ghp_`, `AKIA`) in the terminal logs; 0 `auth.json` under the run folder.

## Observation

The marker block of setup can move once, from the end of the file to just before the first `[plugins]` table. It was seen with the empty block in E and with the 11 servers in F. No key, table or setting changed. In E, the next run left the file byte-identical.

After such a move the file is therefore not byte-identical, although its content is the same.

## Not verified

- A connection to Treg with a real account.
- The MCP servers themselves: the real `npx` servers were not started.
- Windows and PowerShell.
- The published version installed from GitHub: this run used an export of the commit.
- The `--skip-env` option.

Open points of the installer: [roadmap](../roadmap.md#next).
