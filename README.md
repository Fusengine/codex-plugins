# Fusengine Codex Plugins

![version](https://img.shields.io/badge/version-1.0.88-blue?style=flat-square)
![plugins](https://img.shields.io/badge/plugins-30-brightgreen?style=flat-square)
![runtime](https://img.shields.io/badge/runtime-Bun-black?style=flat-square)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

> **Codex CLI plugin marketplace.** 30 plugins for APEX workflow,
> SOLID/DRY enforcement, framework specialists, and MCP integrations. The
> implementation follows the official Codex CLI documentation at
> `developers.openai.com/codex`.

## Installation

```bash
codex plugin marketplace add https://github.com/fusengine/codex.git
~/.codex/.tmp/marketplaces/fusengine-codex/setup.sh
```

Windows PowerShell:

```powershell
codex plugin marketplace add https://github.com/fusengine/codex.git
~/.codex/.tmp/marketplaces/fusengine-codex/setup.ps1
```

That is all. The script runs from the temporary Codex marketplace checkout,
installs dependencies, registers the marketplace, enables hooks, copies
`AGENTS.md`, enables the 30 plugins, prompts for Codex configuration (model,
reasoning effort, personality, approval policy, sandbox mode) and MCP API keys,
installs a shell autoloader (`~/.config/fish/conf.d/codex-env.fish`,
`~/.zshrc`, `~/.bashrc`, or the PowerShell profile), and resolves plugin
`${VAR}` placeholders into static values in `~/.codex/config.toml`.

**Prerequisites:** [Bun](https://bun.sh) and the current stable
[Codex CLI](https://developers.openai.com/codex/cli).

### Codex Config

The setup prompts for base `~/.codex/config.toml` keys and MultiAgentV2
concurrency, then configures required features. `(skip)` preserves an existing
prompted value.

| Key | Values | Docs |
|---|---|---|
| `model` | dynamic visible Codex model catalog | [config-sample](https://developers.openai.com/codex/config-sample) |
| `model_reasoning_effort` | dynamic per selected model (from the live Codex catalog); shipped agents follow the [Model Policy](docs/workflow/agents.md#model-policy) | same |
| `personality` | none, friendly, pragmatic | same |
| `approval_policy` | on-request (pre-selected, recommended — model decides when to ask), never | Codex 0.179 accepts `on-request`, `never` or a `granular` table: `untrusted` is no longer supported and `on-failure` is deprecated, so neither is offered. An existing `approval_policy = "untrusted"` (root, `[profiles.*]`, project tables) is removed at the start of setup — Codex refuses to load a config that holds it — and the default applies; `trust_level = "untrusted"` is another key and is never touched |
| `sandbox_mode` | read-only, workspace-write, danger-full-access | same |
| `features.multi_agent` | not written | deprecated in Codex 0.179 (default `true`); the `= true` the old installer wrote is removed, an explicit `= false` is kept |
| `features.multi_agent_v2.enabled` | auto-set `true` | enables the V2 agent lifecycle |
| `features.multi_agent_v2.tool_namespace` | auto-set `"fusengine_agents"` | project namespace used for native V2 agent tools |
| `features.multi_agent_v2.hide_spawn_agent_metadata` | auto-set `false` | exposes `agent_type` for exact custom-agent selection |
| `features.multi_agent_v2.max_concurrent_threads_per_session` | 4 (default), 6, 8, 12, 16 | total concurrency slots; `4` means root + 3 sub-agents |
| `suppress_unstable_features_warning` | auto-set `true` | silences the MultiAgentV2 under-development warning |

The namespace/metadata pair is runtime-proven on Codex 0.144.1 but remains V2
internal behavior, not a stable public API. Exact custom selection uses
`agent_type` with `fork_turns = "none"` (a numeric value is accepted but means
full history, codex rust-v0.169.0 `multi_agents_v2/spawn.rs`; use `"none"` for
a brief-only child); omitted or `"all"` history rejected role/model/reasoning overrides in that tested runtime.
The returned configured nickname is identity evidence; the task path alone is
not.

### MCP API Keys

The setup prompts key by key. Empty input skips a key. Signup URLs are shown as
placeholders. Values are stored in `~/.codex/.env` with `chmod 600`. Codex loads
that file itself at startup (`$CODEX_HOME/.env`, names starting with `CODEX_`
excepted; on Codex 0.179 a value in that file wins over the same variable
exported in your shell), and the shell autoloader also sources it.

Setup never writes a key value into `config.toml`: each server is written with
the NAME of its variable (`env_vars`, `env_http_headers`,
`bearer_token_env_var`). Servers that expect their key under another name
(`magic`, `gemini-design` read `API_KEY`) start through
`sh -c 'API_KEY="$MAGIC_API_KEY" exec "$@"'`, so those two need a POSIX shell
(not available on plain Windows).

Existing installs. Setup only ever rewrites a `[mcp_servers.<name>]` table it
wrote: one that matches a definition setup writes or wrote for that server (the
current form, the old form with the key in clear, or an older release's form such
as a key in `args` or in the `url`; key value aside, extra fields such as
`startup_timeout_sec` or `tools.*` allowed). Position proves nothing:
`codex mcp add` writes your own tables inside setup's
`# >>> fusengine-codex mcp servers >>>` markers, so a table between them that
matches no definition is yours too. Anything else is yours (another argument, an
`Authorization` header, exa added with `codex mcp add exa --url
https://mcp.exa.ai/mcp` or with your own `tools=` list, your own server named
`memory`...): it is never rewritten and never removed, it is taken out of the MCP
list, and one line before the prompt names it ("already configured by you, kept as
is"). To let setup manage that server, remove your table first, then run setup
again. The limit: a table you typed that is identical to one setup writes or wrote
(for example context7 through `npx` with `--api-key`) cannot be told apart and is
treated as setup's.

The MCP list tells the truth about `config.toml`. On a first install (no setup
table and no setup markers yet) the defaults are pre-selected. On a later run a
box is checked if and only if the server's setup table is present, so a server
chosen earlier (Treg, serper-search...) stays checked, one unchecked earlier
stays unchecked, and a server never offered before appears unchecked. A server
left unchecked has no `[mcp_servers.<name>]` table (nor sub-table) in
`config.toml` afterwards when that table is setup's: the run names the removed
servers, their keys stay in `.env`, and a backup holding the removed table is
taken before the write. Unchecking every box removes all setup tables and leaves
the markers around an empty block (that is how the next run knows it is not a
first install); every other table is kept byte for byte, user tables between the
markers included. Nothing is removed when the question is not
answered (cancel, `--skip-env`, nothing to offer), when `config.toml` is not
valid TOML, or for a table you wrote or one declared as an inline table or with
dotted keys, even partly (`exa.url = ...` under `[mcp_servers]`), which setup
cannot edit safely (named, with what to do by hand). A setup table is removed
whatever key it still holds (absent from `.env`, different from the one in `.env`,
not storable in `.env`, or two different keys): the run warns, naming the server,
the variable and the timestamped backup file (`config.toml.bak.<date>`, never the
rolling `config.toml.bak`) where that key survives, and nothing is written to
`.env` at that step. Only two cases keep a setup table that is unchecked, named: the
backup cannot be written (nothing is removed in that run), and a result that would
not be exactly the file without that server (the result is parsed before the write:
a removed server must be entirely absent, a written one must equal what was meant,
and everything else must be unchanged, otherwise that server is left as it is). The
run never announces a removal that did not happen. A header written with spaces or
quotes (`[mcp_servers . exa . env_http_headers]`) is the same table as its plain
spelling. A second run answered with Enter changes nothing.

At the start of setup, a clear key found in a table setup wrote (in `env` or
`http_headers`, under the variable name, `API_KEY` or `x-api-key`; or, for the
forms of older releases, as `GEMINI_API_KEY` (gemini-design), in `args` after
`--api-key` (context7), as `API_KEY=...` (magic) or as the `exaApiKey` parameter of
the `url` (exa, read as a URL parameter)) is moved to `.env` and the table rewritten
in today's form, as references. What Codex or you added to such a table (`startup_timeout_sec`,
`enabled = false`, `tools.*.approval_mode`...) is kept. A clear key stays in
`config.toml`, and is reported by server name, when:

- the table is yours (see above): you move the key to `.env` and reference it
  yourself (`env_vars`, `env_http_headers`, `bearer_token_env_var`);
- `.env` cannot hold the key unchanged for every reader (Codex, bash, zsh, fish),
  for example a `'` together with a `$`, a space followed by `#`, or a value ending
  with an odd number of backslashes (Codex reads the last one as a line
  continuation or an escaped quote);
- `.env` already holds a DIFFERENT value (also for the old forms), or a line Codex
  does not read the way it is written (a `$` between double quotes): the variable
  name is reported and neither side is overwritten. A checked box must not swallow
  a key, so the MCP step leaves that table as it is too and names it: to use the
  `config.toml` key, put it in `.env` (replace the line, value between single
  quotes); to use the `.env` key, remove that server's table; then run setup again.

A checked server whose setup table still holds a clear key which is not in `.env`
(or that `.env` cannot store) is not rewritten by the MCP step either (the key
would be lost): add the variable to `.env`, or remove the table, then run setup
again. In an old `url`, a key ends at `&` or `#`: a url with anything after it
(`...&exaApiKey=&numResults=5`) is yours, never rewritten or removed. "API keys of
... moved to .env" names only the servers whose key was really moved (not a table
whose key was empty). No key value ever appears in a message, an error or
a log, only variable names and file names. A server declared as an inline table
(`exa = { ... }`) or with dotted keys (`mcp_servers.exa.url = ...`) cannot be
rewritten in place: that server alone is skipped and named, the others are
written. If `config.toml` is not valid TOML, the MCP step is skipped with a
warning. A key in a place setup does not know (another header, an argument or a
`url` it did not write) is not detected.

Setup never turns a `config.toml` Codex accepts into one it refuses: before each
edit of `features`, `approval_policy` and the prompted settings, the result is
parsed, and an edit that would break the file (dotted `features.*` keys, an
inline `features = { ... }`, `[approval_policy.granular]`) is not written; the
setting is named and the rest goes on. An `approval_policy` set as a table is
kept and the question is not asked. In the prompt, the current value is
pre-selected when Codex accepts it, so Enter keeps it.

New backups (`config.toml.bak*`, `chmod 600`) never hold a migrated key, but they
do hold the keys of tables left in place. A timestamped backup
(`config.toml.bak.<date>`) is never overwritten: it is created exclusively, with a
`-1`, `-2`... suffix when several fall in the same second, and the path a message
shows is the file really written. Older timestamped backups with a clear key are
listed by path and never touched — delete them yourself when you no longer need
them. `config.toml.bak` is replaced on every run (never count on it to find a key).

In `.env`, put a value that contains `$`, `\`, `"` or a backtick between single
quotes: between double quotes, Codex or a shell interprets these characters. Setup
does it for the values it writes, and never rewrites a line whose value does not
change: an older `KEY="a$b"` line stays as it is, and Codex reads it without `$b`.
`.env` is written atomically (a temporary file beside it, `chmod 600`, then a
rename; a symbolic link is followed), so a full disk leaves the previous file.

| Variable | MCP server | Signup |
|---|---|---|
| `CONTEXT7_API_KEY` | context7 documentation lookup | https://context7.com |
| `EXA_API_KEY` | exa web search and research | https://exa.ai |
| `SERPER_API_KEY` | serper-search Google results | https://serper.dev |
| `MAGIC_API_KEY` | 21st.dev magic UI generation | https://21st.dev |
| `GEMINI_DESIGN_API_KEY` | gemini-design AI frontend | https://aistudio.google.com/apikey |
| `TREG_TOKEN` (optional) | treg paid tool and data catalog, used by `marketing-expert` | https://treg.to |

Treg is not preselected on a first install (on a later run it stays checked once
chosen). Without `TREG_TOKEN` the server is still added
(`url` only: Codex starts on it, then you sign in with `codex mcp login treg` —
the connection itself is yours to confirm); with it, `config.toml` holds the
variable name (`bearer_token_env_var`), never the token. Measured on Codex
0.179: a server whose `bearer_token_env_var` names an unset variable is never
contacted, so the name is only written when a token exists — add `TREG_TOKEN`
to `.env` later and run setup again. An unset name in `env_vars` or
`env_http_headers` is harmless (the server starts, the header is simply absent).

The prompt only reads `$CODEX_HOME/.env`: a key exported in your shell is not
detected, and the prompt still asks for it. To skip the prompt, put the key in
`~/.codex/.env` before running `setup.sh`.

### What `setup.sh` Does

1. `bun install` - installer dependencies
2. `codex plugin marketplace add https://github.com/fusengine/codex.git` (or
   direct `~/.codex/config.toml` patch when Codex CLI is unavailable)
3. Enables hooks and MultiAgentV2 in `~/.codex/config.toml`, removing incompatible legacy agent limits and the deprecated `features.multi_agent = true`
4. Copies `AGENTS.md` to `~/.codex/AGENTS.md` with overwrite prompt
5. Enables the 30 plugins (`[plugins."NAME@fusengine-codex"] enabled = true`)
6. Prompts for Codex config and auto-sets `suppress_unstable_features_warning`
7. Prompts for API keys and writes `~/.codex/.env` with `chmod 600`
8. Installs the shell autoloader
9. Turns the `${VAR}` placeholders of plugin `mcp.json.bak` files into
   `[mcp_servers.X]` blocks in `~/.codex/config.toml` that reference the variable
   NAMES (never the values)
10. Prints the final MCP report and missing environment variables

> **Why references, not values?** Codex CLI does not interpolate `${VAR}` in
> plugin `mcp.json.bak` files
> ([openai/codex#19582](https://github.com/openai/codex/issues/19582)), and a
> value written into `config.toml` would sit there in clear (and in every
> backup). The configurator writes `env_vars` / `env_http_headers` /
> `bearer_token_env_var` instead; Codex reads the values from `~/.codex/.env`.
> Before anything else, setup also cleans an existing `config.toml` (see above).

## Plugin Inventory

The marketplace `name` matches the folder name (kebab-case, no prefix). Codex
docs require the outer folder name and `plugin.json` name to be the same
normalized plugin name.

| Folder | Manifest name | Version | Description |
|---|---|---|---|
| `ai-pilot` | `ai-pilot` | 1.2.92 | APEX workflow, sniper, research-expert, explore-codebase, websearch, commit, cleaner; `connect-tool` skill |
| `astro-expert` | `astro-expert` | 1.0.30 | Astro 7: Islands, Content Layer, Actions, Server Islands |
| `cartographer` | `cartographer` | 1.0.28 | Auto-generated plugin and project maps |
| `changelog-watcher` | `changelog-watcher` | 1.0.30 | Codex CLI changelog watcher and breaking-change detection |
| `codex-rules` | `codex-rules` | 1.0.49 | Global APEX / SOLID / DRY rules injection |
| `commit-pro` | `commit-pro` | 1.2.41 | Conventional commits, security check, version bump, tag, push |
| `core-guards` | `core-guards` | 1.1.57 | Pre-tool-use safety, SOLID enforcement hooks, statusline |
| `design-expert` | `design-expert` | 2.1.98 | Design director for web, web apps, iOS and Android; OKLCH tokens, Gemini Design MCP |
| `devops-expert` | `devops-expert` | 1.0.3 | Self-hosted IT/DevOps: Docker, Kubernetes, Linux, Proxmox, OpenStack, Terraform/OpenTofu, Ansible, CI/CD, observability, backup, secrets, databases |
| `go-expert` | `go-expert` | 1.0.26 | Go 1.27: idioms, concurrency, backend services, golangci-lint v2, govulncheck |
| `hermes-expert` | `hermes-expert` | 1.0.4 | Nous Research Hermes Agent 1.0+: deploy from a company description, config.yaml, profiles, delegation, cron, gateways, security, chief-of-staff patterns |
| `laravel-expert` | `laravel-expert` | 1.2.31 | Laravel 13, PHP 8.3 to 8.6, Eloquent, Livewire, Reverb, AI SDK, Stripe |
| `lessons` | `lessons` | 1.0.14 | Project memory hooks for never-reproduce lessons in MEMORY/LESSON.md |
| `marketing-expert` | `marketing-expert` | 1.0.0 | Digital marketing on Meta, TikTok, YouTube, LinkedIn and Google Ads: audits, creative, publishing, tracking, reports; accounts through Treg |
| `memory-neural` | `memory-neural` | 1.0.12 | Persistent neural memory with Graphiti and Qdrant |
| `motion-expert` | `motion-expert` | 1.0.5 | Short product films from a real UI or CLI: HTML scene, headless Chrome capture, ffmpeg, owner gates, blind critic |
| `nextjs-expert` | `nextjs-expert` | 1.1.47 | Next.js 16, React 19.3, RSC, Server Actions, Prisma 7, Better Auth |
| `php-expert` | `php-expert` | 1.0.26 | PHP 8.6 for non-Laravel projects: Symfony components, PER-CS 3.1, PHPStan, Pest |
| `prompt-engineer` | `prompt-engineer` | 1.1.26 | Prompt and agent design, A/B testing, guardrails |
| `react-expert` | `react-expert` | 1.0.43 | React 19.3, TanStack Router, Zustand, Testing Library, shadcn/ui |
| `rust-expert` | `rust-expert` | 1.0.26 | Rust 1.100, 2024 edition, async/tokio, axum, cargo tooling |
| `science-expert` | `science-expert` | 1.1.0 | Mathematics, physics and data analysis: every result backed by executed code (Bun, Python standard library, optional uv) |
| `security-expert` | `security-expert` | 1.0.36 | OWASP Top 10, CVE research, dependency audit, security headers |
| `seo` | `seo` | 1.0.29 | SEO / GEO 2026, AI Overviews, structured data, landing-page quality for paid traffic |
| `shadcn-expert` | `shadcn-expert` | 1.0.39 | shadcn/ui with Base UI (default), Radix, React Aria and UI SDK (beta); theming, registries |
| `solid` | `solid` | 1.0.36 | Multi-language SOLID orchestrator |
| `swift-apple-expert` | `swift-apple-expert` | 1.1.44 | Swift 6.4 and SwiftUI for iOS 27 and all Apple platforms; Apple Intelligence, system frameworks, Metal, media (15 skills) |
| `tailwindcss` | `tailwindcss` | 1.1.32 | Tailwind v4.3, Oxide engine, OKLCH, container queries |
| `tanstack-start-expert` | `tanstack-start-expert` | 1.0.28 | TanStack Start: file-based routing, server functions, selective SSR, Nitro |
| `typescript-expert` | `typescript-expert` | 1.0.26 | TypeScript 7.1 for CLIs, libraries and backends on Node or Bun |

## Codex CLI Conventions

| Concept | Implementation | Docs |
|---|---|---|
| Plugin manifest | `.codex-plugin/plugin.json` | `developers.openai.com/codex/plugins/build` |
| Plugin name = folder name | enforced via `fix-conformance.ts` | same |
| Marketplace registry | `.agents/plugins/marketplace.json` (`source: {source:"local", path}`) | same |
| Skill | `skills/<name>/SKILL.md` with strict `name` and `description` frontmatter | `developers.openai.com/codex/skills` |
| Subagent | `agents/<name>.toml` with `sandbox_mode` and `developer_instructions` | `developers.openai.com/codex/subagents` |
| Hooks | `hooks/hooks.json`, 11 events | `developers.openai.com/codex/hooks` |
| Hook env vars | `${PLUGIN_ROOT}`, `${PLUGIN_DATA}` | same |
| MCP servers | `mcp.json.bak` direct map (installer source; written to `config.toml`) | PR #18780 |
| AGENTS.md | Auto-loaded from `~/.codex/AGENTS.md` plus Git root to CWD walk | `developers.openai.com/codex/guides/agents-md` |

### 11 Codex Hook Events

- `SessionStart` - session boot (`startup`, `resume`, `clear`)
- `UserPromptSubmit` - user prompt submission
- `PreToolUse` - before tool execution (matcher = regex on tool name)
- `PermissionRequest` - when approval is required
- `PostToolUse` - after tool execution
- `SubagentStart` / `SubagentStop` - sub-agent start and end
- `PreCompact` / `PostCompact` - before and after a context compaction
- `Stop` - end of turn
- `SessionEnd` - end of session

Every event is wired by at least one plugin; `PermissionRequest`, `PreCompact`
and `PostCompact` by `core-guards` only. `scripts/lib/hooks-validation.ts`
rejects any other event name.

### 13 MCP Servers In The Setup List

The `mcp-select` prompt offers only servers setup can really install: the 13
that have a definition (`exa`, `sequential-thinking`, `context7`,
`gemini-design`, `shadcn`, `magic`, `memory`, `next-devtools`, `XcodeBuildMCP`,
`apple-docs`, `fuse-browser`, `serper-search` defined in the plugins'
`mcp.json.bak`, and `treg` defined in the catalog, not preselected on a first
install). Each one selected is written to `config.toml`; each one left unchecked
has no setup table there (see "Existing installs" above).

**No longer offered (11):** `astro-docs`, `filesystem`, `postgres`, `github`,
`supabase`, `slack`, `sentry`, `stripe`, `notion`, `brave-search`, `replicate`
have no server definition in this repository (no command or URL to write), so
selecting them could only do nothing. Their metadata stays in
`scripts/lib/install/mcp-catalog.ts`; add such a server yourself with
`codex mcp add`.

## Layout

```text
codex-plugins/
├── AGENTS.md                          # global Codex rules
├── setup.sh                           # install entry point
├── package.json                       # Bun, type: module
├── tsconfig.json                      # Bun strict
├── .agents/plugins/marketplace.json   # 30-plugin registry
├── plugins/                           # 30 plugins
│   └── <plugin>/
│       ├── .codex-plugin/plugin.json
│       ├── skills/<name>/SKILL.md
│       ├── agents/<name>.toml
│       ├── hooks/hooks.json
│       ├── mcp.json.bak               # MCP defs (installer source for config.toml)
│       ├── scripts/                   # agent-invoked CLI tools only (design-expert
│       │                              #   layout-check/, seo parse/validate/audit tools,
│       │                              #   a few core-guards test helpers) — no hook scripts
│       └── .cartographer/             # generated maps
└── scripts/                           # Bun tooling
    ├── migrate.ts                     # claude-plugins to codex-plugins
    ├── install-codex.ts               # installer entry
    ├── convert-py-to-bun.ts           # regex-based .py to .ts converter
    ├── fix-conformance.ts             # align manifests/models/marketplace
    ├── fix-real-issues.ts             # fix interfaces/matchers after audit
    ├── fix-legacy-py-paths.ts         # patch ~/.claude to ~/.codex in _legacy_py
    ├── final-conformance.ts           # SKILL.md cleanup and wrappers
    └── lib/
        └── install/                   # runner, marketplace, features, agents-md, enable-plugins, mcp
```

## Known Limitations (Codex CLI 0.130.x)

| Limit | Status |
|---|---|
| `codex plugin add NAME@MARKETPLACE` | Not available in 0.130.0; fallback patches `config.toml` directly |
| Command-backed statusline (`["bun", "/path"]`) | Removed from runtime since PR #10546; feature request open (issue #20244). Statusline code is preserved in `core-guards/statusline/` for future support |

> **`@fusengine/harness` guard on Codex — `git commit`/`git add` and installs
> are hard-denied outside Ralph mode.** Codex has no interactive approval
> channel and does not honor `permissionDecision: "ask"` (it fails open —
> Codex's own `pre_tool_use.rs` test `unsupported_permission_decision_fails_open`),
> so the harness downgrades every `ask` to an explicit deny. As a result
> `git commit`, `git add`, `git checkout -b` (and every `git push` / `checkout` /
> `reset` / `merge` / … confirmation gate) plus project installs (`bun install`,
> `npm install`, `pip install`, …) are **denied** on Codex unless `RALPH_MODE=1`
> is set. Ralph mode exempts only the safe set (`git add`, `git commit`,
> `git checkout -b`, `git status` / `diff` / `log`) and project installs; system
> installs (`brew`, `apt`, …) stay denied even then, and destructive git
> (`push --force`, `reset --hard`, `branch -D`) is always blocked.

## Known Gaps (claude-plugins to codex-plugins parity)

All gaps identified in the v1.1.x parity diff are closed in v1.2.0:

- [x] Codex file backups before modification (`fs-helpers.ts` + `backup.ts`)
- [x] `setup-plugins.ts`: centralized per-plugin install orchestration
- [x] Expanded MCP catalog: +12 servers (`mcp-catalog.ts`, 24 total)
- [x] Dedicated shell environment installers (conf.d / rc append / PowerShell profile)
- [x] Built `dist/` statusline (custom statusline not supported by Codex 0.130; tracked in issue #17827)
- [~] `_shared/`: duplicate `apex_constants.ts` identified versus `apex-constants.ts`; four other snake_case files are confirmed unique. Manual cleanup remains.
- [x] `commit-pro`: assets restored from claude-plugins (`commands/`, `CHANGELOG.md`, `LICENSE`, `README.md`). Hooks were not restored.
- [x] `perf-env.ts`: binary-verified Codex environment prompt (`RUST_LOG`, `CODEX_TUI_ROUNDED`, `GIT_OPTIONAL_LOCKS`)
- [x] `plugin-scanner.ts`: post-install diagnostic report (manifest / hooks / MCP / skills / agents per plugin)

> There is no Codex equivalent for Claude Code performance variables
> (`CLAUDE_CODE_FORK_SUBAGENT`, `CLAUDE_CODE_ATTRIBUTION_HEADER`,
> `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`, `DISABLE_AUTOUPDATER`). This was
> verified with `strings $(which codex)` on 0.130.0; those symbols do not exist
> in the binary. Codex has no CLI telemetry toggle or autoupdate toggle
> equivalent; telemetry is server-side and upgrades use `codex --upgrade`.
> `perf-env.ts` is limited to the three recognized environment variables.

### `plugin-scanner` Output

```text
Plugin diagnostic (30 plugins scanned):
  ai-pilot              manifest OK  hooks 4 evt / 12 hdl  mcp 2  skills 6  agents 5
  astro-expert          manifest OK  hooks 2 evt /  4 hdl  mcp 1  skills 12 agents 1
  ...
Issues: 0 missing manifest, 0 malformed hooks.json, 0 malformed mcp.json.bak.
```

## Dev Tools

```bash
bun run migrate                         # regenerate plugins/* from ../claude-plugins/
bun run scripts/convert-py-to-bun.ts    # batch py to ts conversion
bun run scripts/fix-conformance.ts      # align manifests/models/marketplace
```

## License

MIT. See [LICENSE](LICENSE).
