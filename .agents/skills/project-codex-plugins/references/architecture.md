# Architecture

## Top-level layout

| Path | Role |
|---|---|
| `plugins/` | Source of truth: 30 Codex plugins, one per directory, each with `.codex-plugin/plugin.json` and any of `agents/*.toml`, `skills/`, `hooks/` |
| `plugins/codex-rules/` | Shared rules `rules/00-08-*.md` + `templates/AGENTS.md.template` (byte-identical to root `AGENTS.md`, locked by `agents-md-template-identity.test.ts`) |
| `.agents/plugins/marketplace.json` | Marketplace manifest: suite version + per-plugin versions (the release mirror) |
| `.agents/skills/` | Project skills auto-discovered by Codex (this skill) |
| `scripts/` | Entry points: `migrate.ts`, `sync-agents.ts`, `validate.ts`, `final-conformance.ts`, `update-harness.ts`, `install-codex.ts`, historical `fix-*.ts` |
| `scripts/lib/` | Generators, validators, `harness-hook-policy.ts`, `harness-hook-routes.json`, colocated `*.test.ts` |
| `scripts/port/` | `three-way.ts`: 3-way merge of claude-plugins updates (dry run by default, `--verify` lists replaced Codex lines) |
| `scripts/lib/install/` | Installer internals: config prompt, model catalog, TOML upsert, AGENTS.md merge, hooks trust, exec policy, harness update |
| `scripts/tests/` | Harness env/runtime tests (`*.test.mts`) |
| `portage/` | Gitignored Claude-side snapshot — read only, never edit |
| `docs/` | `workflow/agents.md` (canonical model policy), `reference/`, `validation/`, `reports/`, real-condition reports, `decisions.md`, `roadmap.md`, `task-list.md`, `GAP-HARNESS.md` |
| `MEMORY/LESSON.md` | Gitignored lessons log |
| `setup.sh` / `setup.ps1` | End-user install entry, run from the Codex marketplace checkout |

## Agent TOML pipeline

1. Claude-style source agent → `buildAgentToml` in `scripts/lib/agent-toml.ts`.
2. Model and effort come only from the name-keyed `AGENT_TIERS` map (tiers `DEFAULT`, `JUDGE`, `DESIGN`, `NON_CORE`, `SECURITY` in `TIER_PROFILES`, combined into `AGENT_MODEL_PROFILES`); the source `model:` frontmatter is ignored; unknown names fall back to `DEFAULT`.
3. Output: `plugins/<plugin>/agents/<name>.toml` (46 files).
4. Install / `sync:agents`: the materializer writes `~/.codex/agents/*.toml` with a "Managed by fusengine-codex" header and absolute skill paths into this repo, plus `~/.codex/prompts` symlinks.

## Installer: `config.toml` and API keys

Files are under `scripts/lib/install/`; `runner.ts` gives the order of the steps.

- **Keys:** `config.toml` holds variable names only (`env_vars`, `env_http_headers`, `bearer_token_env_var`, built in `mcp-server-config.ts`). The values live in `$CODEX_HOME/.env` (`env-file.ts`).
- **How Codex reads that file** (measured on Codex 0.179.0, 2026-12-19; not documented behaviour): a value in `.env` wins over the same variable of the shell, and a stdio server receives every variable of the file, not only those in its `env_vars`. Names starting with `CODEX_` are excepted. The official docs say otherwise for stdio servers, so measure again after a Codex upgrade.
- **First step on an existing config:** `config-sanitize.ts` removes `approval_policy = "untrusted"`, which Codex 0.179 refuses, and moves clear keys of setup's tables to `.env`, before any Codex call.
- **Table ownership** (`mcp-ownership.ts`): a `[mcp_servers.<name>]` table is setup's when it matches a definition setup writes now, or one an older release wrote (`mcp-legacy.ts`), key value aside. Its position proves nothing: `codex mcp add` writes the user's tables inside setup's markers. Any other table is the user's: named before the list, never offered, rewritten or removed. Same for a table declared, even partly, as an inline table or dotted keys. Limit: a user's table identical to one of these definitions is treated as setup's. A release that changes a definition must add the old form to `mcp-legacy.ts`.
- **Server list** (`mcp-state.ts`, `mcp-select.ts`): the first install preselects the defaults. Later, a box is checked only if the server's setup table is in the file. The markers stay around an empty block, so that "everything unchecked" is not read as a first install.
- **Unchecked = removed whole** (`mcp-deselect.ts`): the table and its sub-tables go, a key in `.env` stays. A backup comes first; without it nothing is removed. A key that `.env` does not hold survives only in the timestamped backup, named on screen. Cancelling the list, or a `config.toml` that is not valid TOML, removes nothing.
- **Different keys:** when a checked server's table and `.env` hold different keys, neither is overwritten and the table stays as it is (`mcp-key-state.ts`).
- **Check before the write** (`mcp-write-guard.ts`, called by `mcp-config-write.ts`): the result is parsed. A removed server must be absent, a written one must be exactly the intended table, and the rest of the file unchanged; otherwise that server is left as it is and named.
- **Extra fields** that Codex or the user added to a setup table are kept (`mcp-extras.ts`).
- **Other settings:** an edit that would turn a valid file into invalid TOML is skipped and named (`toml-guard.ts`).

## Hooks

Every hook command routes through `@fusengine/harness`. A hook entry is valid only when it exists in three places: the plugin `hooks/hooks.json`, the `EVENTS` allowlist in `scripts/lib/hooks-validation.ts`, and the canonical route in `scripts/lib/harness-hook-routes.json`. `HARNESS_VERSION` in `scripts/lib/harness-hook-policy.ts` must equal the installed harness version.

## Contract tests that lock behaviour

- `agent-toml.test.ts`, `agent-tier-matrix.test.ts` — the 46-agent model/effort matrix, counts, titles and JSDoc.
- `security-agent-pilot.test.ts` + `docs/validation/security-agent-pilot/baseline.toml` — pilot-locked `security-expert`.
- `agents-md-routing.test.ts`, `agents-md-template-identity.test.ts` — AGENTS.md wording and template identity.
- `harness-hook-validation.test.ts` — the real `plugins/` tree against the route registry.
