# Roadmap

Read with `docs/decisions.md` at the start of every mandate. Done = shipped or applied; In progress = open mandate; Next = grounded open items, each with its source.

## Done

Design-expert tuning toward krazmail.app / fiduplex.ch (design-expert 2.1.91 → 2.1.97, ai-pilot 1.2.87 → 1.2.91; source + `~/.codex` cache, `docs/decisions.md` 2026-12-10..12, reports `docs/research/runs-44-45/`):

- 2026-12-10 — Reference study first: Sol opens the nearest of the 15 `refs-design/*-recode` templates (render + `index.html`/`styles.css`) before any sketch, as inspiration, never copied.
- 2026-12-10 — Tokens (type scale, spacing, radius, shadows) taken from the studied `styles.css`, hues re-tinted to the subject.
- 2026-12-10 — Hero-first build: hero fully styled and captured vs the nearest reference, then section by section, never bare HTML then style.
- 2026-12-11 — Heading scale per `fluid-typography.md`: no giant headings, no roman/italic or accent split on any heading, hero included.
- 2026-12-11 — Gate 0 brief = owner words only, never a requirement or ban from analysis agents (`ask-sol-47.md`).
- 2026-12-11 — Facts drafted with `<!-- mock -->` markers instead of dodges (« non publié »), plus a dodge-copy check before delivery.
- 2026-12-11 — One-row mobile header with a `<details>` menu (`fix-nav-51.md`).
- 2026-12-11 — Judge stricter (`design-review/references/review-procedure.md`): judged by capture vs krazmail/fiduplex; a wrapped mobile link row, a lost CTA or a dead burger blocks.
- 2026-12-12 — Owner « la c'est qualitatif » on run 51: design-expert 2.1.97 / ai-pilot 1.2.91 is the accepted baseline.

Earlier:

- v1.0.88 — released (PR #74, tag `v1.0.88`): an MCP server left unchecked in the installer has no table in `config.toml` after the run (owner « si les mcp son decoché ca doit pas apparaitre », `docs/decisions.md` 2026-12-19). On later runs the boxes show the current state of the file; a table the user wrote is never offered, rewritten or removed, wherever it sits; tables written by older releases are recognised; a key that differs from `.env` is never replaced silently; nothing is removed without a backup, and timestamped backups never overwrite each other. Real runs: `docs/reports/2026-12-19-installer-deselect-real-run.md`.
- v1.0.87 — released (PR #73, tag `v1.0.87`): installer fix for Codex 0.179 (owner « oui il a treg?? », `docs/decisions.md` 2026-12-19). `untrusted` no longer offered, and removed from an existing config before any Codex call; `on-request` preselected; API keys referenced by name in `config.toml`, values in `$CODEX_HOME/.env`, old clear keys moved there; only MCP servers with a definition offered (Treg unchecked, optional key); deprecated `multi_agent` no longer written; a user's own MCP table never rewritten. Real runs: `docs/reports/2026-12-19-installer-real-run.md`.
- v1.0.86 — released (PR #72, tag `v1.0.86`): port of claude-plugins up to 1.40.22 as a three-way merge, Codex tuning kept (`docs/reports/2026-12-19-port-claude-1-40-21.md`). New plugins `science-expert`, `marketing-expert`, `motion-expert`; new agent `cleaner` and skill `connect-tool` in ai-pilot; 30 plugins, 46 agents, 274 skills. `design-expert` on `gpt-6.3-astra`/medium and `security-expert` on `gpt-6.2-sol`/high (owner, `docs/decisions.md` 2026-12-19). Merge tool `scripts/port/` and private-data check `bun run check:private`. Rule 08: a reminder after a successful call is not a block.
- v1.0.85 — released (PR #71, tag `v1.0.85`): design-expert reference-bar study, review procedure and mobile nav from runs 44-51 (detail above); `trusted_content_hash` keeps cached plugin hooks trusted after a content change.
- v1.0.84 — released (PR #70, tag `v1.0.84`): a headless run in an empty folder with no stack named defaults to TanStack Start through its official CLI.
- v1.0.83 — released (PR #69, tag `v1.0.83`): shadcn/ui and Lucide required on React web stacks.
- v1.0.82 — released (PR #68, tag `v1.0.82`): AGENTS.md, rules and orchestration skills made coherent, one owning rule per detail.
- v1.0.81 — released (PR #67, tag `v1.0.81`): `design-expert` on Sol 6.2 `max`, a named exception (owner « Oui, en max », `docs/decisions.md` 2026-11-19): new tier `DESIGN` `gpt-6.2-sol`/`max` (1 agent), `JUDGE` now 6; `max` stays retired for the other 39 agents. Code of record `TIER_PROFILES` + `AGENT_TIERS` in `scripts/lib/agent-toml.ts`; policy `docs/workflow/agents.md` § Model Policy.
- v1.0.80 — released (PR #66, tag `v1.0.80`): launchd job removed; the audited harness auto-update runs best-effort at the end of `bun run sync:agents` and the installer `./setup.sh` (skip with `FUSE_HARNESS_AUTO_UPDATE=0`; registry lookup bounded by `FUSE_HARNESS_REGISTRY_TIMEOUT_SEC`, default 15 s; setup keeps a `~/.codex` runtime newer than the repo pin instead of downgrading it).
- v1.0.79 — released (PR #65, tag `v1.0.79`): harness auto-update with exact pin (owner « oui met le but estq ue ca ce mette a jours tous seul », « lance la tache », `docs/decisions.md` 2026-11-18). `update-harness` always writes an exact pin `X.Y.Z` and rewrites a `^X` spec. `bun run harness:auto-update` audits, validates and tests `<latest>` in a temporary `git worktree` of HEAD, and only then swaps the harness atomically into `~/.codex`; 3 backups kept, rollback on failure, 24 h stale-lock limit, log `~/Library/Logs/fusengine-harness-auto-update.log`. The scheduled background trigger shipped in this release was removed afterwards (see v1.0.80).
- v1.0.78 — Sol 6.2 fleet + harness 0.1.126 commit cycle, merged as PR #64, tag `v1.0.78` (items below).
- 2026-11-18 — Sol 6.2 fleet reorganisation (owner « okay sol 6.2 est sorti on vas reorganisé tous propremet repense », `docs/decisions.md`). 40 agent TOMLs regenerated from `scripts/lib/agent-toml.ts`: `DEFAULT` `gpt-6.2-sol`/medium (25), `JUDGE` `gpt-6.2-sol`/high (7), `NON_CORE` `gpt-6.1-terra`/medium (7), `SECURITY` `gpt-6.1-terra`/high (1, `security-expert`). Effort `max` retired fleet-wide, `ultra` never used. Policy: `docs/workflow/agents.md` § Model Policy.
- 2026-11-18 — Fleet synced to `~/.codex/agents` through `bun run sync:agents` (backups in `docs/validation/sol62-sync-backup-2026-11-18/`); coordinator moved to `gpt-6.2-sol`/medium in `~/.codex/config.toml` (applied by the owner).
- 2026-11-18 — Real-condition run passed: R1 fleet load 4/4 model+effort match; R2c `design-expert` (sol/high) redid the support-workbench mockup (`docs/real-conditions-sol62-fleet-2026-11-18.md`).
- 2026-11-18 — `@fusengine/harness` 0.1.125 → 0.1.126, exact pin in `package.json`, `HARNESS_VERSION` = `0.1.126`; same version installed in `~/.codex/node_modules` (backup `docs/validation/harness-0.1.126-backup-2026-11-18/`).
- v1.0.77 — harness pinned 0.1.124 then bumped to 0.1.125 (PR #63).
- v1.0.76 — 10 shell templates marked executable; 2026-11-15 audit report added (PR #62).
- v1.0.75 — Harness PRD mode (Part B): the lead runs `prd init` itself, task PRD before any executor, lead runs `prd status` / `validate` / `compact`; harness 0.1.123 (PR #61).
- v1.0.74 — Per-project `docs/roadmap.md` and project skill `.agents/skills/project-<name>/` in lead-orchestration (Part A), harness 0.1.121 (PR #60).
- v1.0.73 — `brainstorming` launched at Analyze for new features and analyse/improve requests (PR #59).
- v1.0.72 — Port of claude-plugins 1.40.1-1.40.2: commit cycle, suggestions, product lens, ideas mode (PR #58).
- 2026-11-15 — Relayed-go owner decision recorded (PR #57).
- 2026-11-13 — Swift port from the coreyfloyd/agents fork into `solid-swift` (`state-machines.md`, `LoadState`).
- 2026-11-11 — MIT license, copyright holder "Fusengine Sàrl" (root and `plugins/commit-pro/LICENSE`).

## In progress

None.

## Next

- Mobile header: capture the menu in its open state at 390px, not only closed (`fix-nav-51.md`, Not verified).
- Product pages (bakery subject): show prices.
- design-web `templates/responsive-mobile-nav.md` Pattern 2 (Hamburger + Drawer): rewrite — burger without `aria-expanded`.
- `AGENTS.md:31` ("Real deliverables, no demo by default") — mock-data exception for design mockups: proposal pending owner decision.
- Harness design-pipeline gate should accept an explicit output folder: in R2/R2b it demanded `design-system.md` at the cwd root of a read-only project and stopped `design-expert` (`docs/real-conditions-sol62-fleet-2026-11-18.md`, Deviations 1 and Not verified).
- Redone support-workbench mockup lost content vs the "before": 5 of 7 sidebar nav items (Tickets, Messages, Clients, Équipe et rôles, Canaux), the message preview in each list row, and the System option of the Clair/Sombre/Système theme control (now a single dark-mode toggle) (`docs/validation/sol62-real-run/before-inbox-light.png` vs `after-inbox-light.png`).
- Harness auto-update: audit the staged runtime before the swap — the transitive deps of the promoted binary are not audited today.
- Harness auto-update: clean orphan `harness-audit-*` temp dirs.
- Commit agent post-commit step: support the Codex layout (`.codex-plugin/plugin.json` + `.agents/plugins/marketplace.json`) instead of `.claude-plugin/` only.
- Skill paths: `sync:agents` rewrites `~/.codex` agent skill paths cache→repo; align with the install mode.
- Command files: 24 of the 36 still show `/prompts:`, which Codex removed; correct the text or turn them into skills — waiting for the owner (port report, § 7 Known limits).
- `.cartographer` maps tracked in Git: the harness writes absolute local paths each time it regenerates one; stop tracking them or change the harness — waiting for the owner (port report, § 7 Known limits).
- Installer, open after v1.0.88 — waiting for the owner's go (files under `scripts/lib/install/`):
  - `mcp.ts`: the final report looks only at the shell environment and at every bundled server, so it calls a key missing when it is in `.env` or when its server was not selected.
  - `features.ts`, `config-prompt.ts` and `exec-policy-approval.ts` write `config.toml` in place (`Bun.write`); the cleaning and MCP steps already write it atomically (`atomic-write.ts`).
  - `mcp-configurator.ts`: comments inside a rewritten MCP table are lost.
  - `features.ts`: with dotted `features.*` keys or an inline `features` table, a setting that would make the file invalid is skipped with a warning (seen on `features.hooks`).
  - `backup.ts`: the rolling `config.toml.bak` is overwritten on each run (the timestamped copies are never overwritten).
  - A key that differs between `config.toml` and `.env` is reported three times in one run: twice by `config-sanitize-log.ts`, once by the MCP step. Product opinion of the final review: one short line before the server list.
  - `mcp-key-prompt.ts`: Ctrl-C at a key question stops the questions only; the server list already answered is still applied, removals included.
  - `--skip-env`: not exercised in a real run.
  - Search for code left unused by the installer fixes of v1.0.87 and v1.0.88: not done.
- `plugins/motion-expert/agents/motion-expert.toml:32` still tells the agent to end its turn when it asks for `sniper`; rule 08 now says to finish the task and report the reminder.
- `scripts/port/args.ts`: after the release, move `DEFAULT_BASE` (`8784799b`) and `DEFAULT_HEAD` (`cc4420c5`, 1.40.21) to `v1.40.22`, the last ported version.
- Harness: proposals from the read-only audit of 2026-12-19 (not filed in this repository), not started — owner rule « touche pas au harness » (`docs/decisions.md` 2026-12-06).
- Open decisions of the port review: `docs/reports/2026-12-19-port-review-only.md` § What to decide first.
