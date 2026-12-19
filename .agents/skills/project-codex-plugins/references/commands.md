# Commands

All `bun run` commands below are `package.json` scripts; `bun install` and `bun test` are Bun built-ins (there is no `test` script).

## Install (repo dev)

| Command | Effect |
|---|---|
| `bun install` | Install repo deps (respects the exact harness pin) |

End users install through `setup.sh` / `setup.ps1` from the Codex marketplace checkout (README § Installation); never run them from an agent without an owner mandate naming them.

### Run the installer in isolation

Never on the real home. Export the commit (`git archive`) to a throwaway folder, run `bun install` there, then start the real installer through a terminal (or `expect`):

```bash
env -i HOME="$T/hhome" CODEX_HOME="$T/home" USER=throwaway SHELL=/bin/zsh \
  LANG=en_US.UTF-8 TERM=xterm-256color PATH="/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin" \
  FUSE_HARNESS_AUTO_UPDATE=0 bun scripts/install-codex.ts
```

- `T` is a throwaway folder; print and check both homes before each command. `env -i` matters: without it the shell's real keys reach the installer.
- Type fake keys only (`FAKE-...`). `--skip-env` skips the MCP step: leave it out to test keys and servers.
- Upgrade test: install the old version, then put the new one at the SAME repo path. An already registered marketplace is not added again, so another path would keep pointing at the old copy.
- Proof: `codex features list` and `codex mcp list` exit 0 in the same environment, no fake key left in `config.toml`, a second run answered with Enter changes no setting. Examples: `docs/reports/2026-12-19-installer-real-run.md` and `docs/reports/2026-12-19-installer-deselect-real-run.md`.
- Driving the server list by arrow keys: user-owned servers are not in the list, so count the boxes shown on screen.

## Validate and test

| Command | Effect |
|---|---|
| `bun run validate` | `scripts/validate.ts`: deprecated-flag cleanup, hook config, harness hook wiring, sub-checks. Mandatory proof for any `hooks.json`, `plugin.json` or manifest change |
| `bun run check:private` | `scripts/check/private.ts`: fails on a home path, the user's home folder, account, git name or e-mail, or a token format in any tracked or untracked file (read at run time, never printed). Run before every release; read-only |
| `bun test` | Every colocated `scripts/lib/**/*.test.ts` and `scripts/tests/*.test.mts` |
| `bun test scripts/lib/agent-toml.test.ts` | Model/effort matrix after an agent change |
| `bun test --path-ignore-patterns 'docs/research/**'` | Same, skipping test files inside archived design-run outputs under `docs/research/` |
| `bunx tsc --noEmit` | Type check (no build step) |

Run `bun run validate` as the full gate: its hook check runs `validateHarnessHookWiring` before `validateHooksConfig` (`scripts/lib/hook-config-validation.ts`), so testing one sub-validator alone can give a false green.

## Generate

| Command | Effect |
|---|---|
| `bun run migrate` | Regenerate `plugins/*` from `../claude-plugins/` (`scripts/migrate.ts`) |
| `bun run conformance:fix` | `scripts/final-conformance.ts` conformance pass |

## Port a claude-plugins update

`scripts/port/three-way.ts` merges the last ported Claude commit, the new Claude version and Codex: the Claude change comes in, the Codex tuning stays. Source repo: `--source <dir>` or `CLAUDE_PLUGINS_SRC`, default `../claude-plugins`.

1. Dry run: `bun scripts/port/three-way.ts --base <last ported ref> --head <tag>`. Give both refs; the defaults in `scripts/port/args.ts` may be one port behind.
2. Same command with `--plugin <name> --apply`: writes clean and new files only. `--conflicts-dir <dir outside the repo>` receives the conflicts to merge by hand; `--delete-safe` also deletes files removed upstream and unmodified here.
3. `ai-pilot` and `design-expert` are skipped by `--apply` unless `--allow-review-only`: review them line by line.
4. `--verify` lists the Codex-only lines missing compared with `origin/main` and exits 1 if there is any: justify each one in the report. It does not see text that Claude removed and that comes back.
5. Run the gates above, then a real Codex run (isolation: `pitfalls.md`). Report: `docs/reports/<YYYY-MM-DD>-port-claude-<version>.md`.

## Harness

| Command | Effect |
|---|---|
| `bun run update-harness -- --check` | Report installed / declared / audited / latest / `~/.codex` versions, exit 1 if not up to date; writes nothing |
| `bun run update-harness -- <X.Y.Z>` | Exact pin to `X.Y.Z`, reinstall, audit all scopes, advance `HARNESS_VERSION` |
| `bun run update-harness` | Same with the latest version; always writes an exact pin and rewrites a `^X` spec |
| `bun run harness:auto-update` | `scripts/harness-auto-update.ts`: never touches the working repo; audits, validates and tests `<latest>` in a temporary `git worktree` of HEAD, then swaps the harness atomically into `~/.codex` (3 backups, rollback on failure, PID lock, stale after 24 h) |
| `bun run harness:auto-update -- --dry-run` | Prints the decision only: no log, no lock, no worktree, no write |

### Automatic update (no background job)

- The same audited flow runs best-effort at the end of `bun run sync:agents` and the installer (`./setup.sh`); a failure (registry unreachable, audit/test failure) logs one warning and the command carries on. Skip with `FUSE_HARNESS_AUTO_UPDATE=0`.
- Log: `~/Library/Logs/fusengine-harness-auto-update.log` (lock under `~/Library/Caches`). It logs when the repo pin is behind `~/.codex`; the repo pin is bumped at the next commit cycle.

## Writes outside the repo (owner mandate only)

| Command | Effect |
|---|---|
| `bun run sync:agents` | Materializes `~/.codex/agents/*.toml` and `~/.codex/prompts` symlinks, then runs the best-effort harness auto-update. Never as a "regen" step; back up both folders first |

## Release

Every commit, push, PR, merge, tag and release goes through the `commit` agent (`$commit-pro:commit` + `$commit-pro:git-flow`): WIP commits on the working branch, then at the commit cycle push, PR, merge (never squash), tag. No CI workflow in this repo (owner, `docs/decisions.md` 2026-12-12): the gates run locally before the merge. The agent bumps `.codex-plugin/plugin.json` versions, mirrors them in `.agents/plugins/marketplace.json` and appends `CHANGELOG.md`.
