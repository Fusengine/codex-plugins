# Pitfalls

Traps and how to avoid them. Incident history stays in `MEMORY/LESSON.md`.

| Trap | Avoid it |
|---|---|
| `bun run sync:agents` run as a "regen" step overwrote `~/.codex/agents` and `~/.codex/prompts` | Agent TOMLs regenerate from `scripts/lib/agent-toml.ts` inside the repo. Every brief that touches agents says "never run bun run sync:agents (writes ~/.codex)"; sync only on an owner mandate, backup first |
| Raw `cp`/`rsync` of `plugins/*/agents/*.toml` into `~/.codex/agents` | Installed TOMLs carry a managed header and absolute skill paths; use the materializer (`sync:agents`) only |
| A hook entry added only in `hooks.json` is silently inactive or fails validate | Edit three places: plugin `hooks.json`, `EVENTS` in `scripts/lib/hooks-validation.ts`, route in `scripts/lib/harness-hook-routes.json`; then `bun run validate` + `bun test`. A new entry is a new trust key: untrusted until the hooks-trust prompt runs |
| A key accepted by Codex is rejected by our validator (e.g. `additionalContextLimit`) | Check both sides: Codex source and our allowlists (`HANDLER_KEYS`, `EVENTS`). Proof = `bun run validate`, never a generic JSON parse |
| `^X` harness spec resolves a newer `0.1.x` and breaks the installed == target check | Pin exact `"X.Y.Z"`; `update-harness` and `harness:auto-update` always write an exact pin and rewrite a `^X` spec. Never hand-edit a caret back in |
| Writing the harness runtime into `~/.codex` on a no-op exit 0 ("already X") taken as "audited" | Gate every runtime write on proof that THIS run audited, validated and tested the version, never on an exit code. `harness:auto-update` follows this: worktree run first, swap only after a green run |
| `HARNESS_VERSION` bumped without installing (or the reverse) | It is compared by strict equality with the installed harness; bump both together via `update-harness` |
| Agent count or tier change breaks contract tests on titles/JSDoc | Update `agent-toml.test.ts` and `agent-tier-matrix.test.ts` including test titles and the dated policy JSDoc above `export const AGENT_TIERS` (must cite `docs/decisions.md` and the decision date) |
| Replacing `security-expert.toml` content | It is pilot-locked against `baseline.toml`: merge source content, never replace |
| New skill dir under a plugin whose `.cartographer` index is force-tracked | `git add -f` every `index.md` level, never `.enriched.json` |
| Editing `portage/` | Gitignored Claude snapshot; `plugins/` is the source of truth |
| `migratePlugin` on a new expert plugin fails on manifest, unresolved skill refs and missing hook routes | Hand-port manifest/agent/hooks from a sibling (e.g. `go-expert`), strip the extra blank line after frontmatter, diff bodies vs source |
| Commit agent assumes `.claude-plugin/` | This repo uses `.codex-plugin/plugin.json` + `.agents/plugins/marketplace.json`; say so in the commit brief |
| Commit agent stops on untracked run artifacts absent from the brief | List every untracked path with `git status --porcelain --untracked-files=all` in the commit brief, each marked include or exclude |
| Managed-block writer duplicates `[hooks.state.*]` / `[mcp_servers.*]` tables and Codex refuses to start | Dedupe by table header, never trust marker pairs; test on a real broken file and assert idempotence |
| `process.exit` inside `try`/`catch` skips `finally` | Capture the exit code, let `finally` run, exit once after the block |
| Line-number citations into `lead-orchestration/SKILL.md` drift after an insertion | Recompute the citing lines in `agent-creator` references by grepping content, same mandate |
| `design-expert` agent cannot write `.toml` (hook block); design-pipeline gate needs `design-system.md` at the cwd root | Route `.toml` edits to a non-design agent; run design work in a cwd where `design-system.md` can live at the root |
| Fix verified in the repo but not in the deployed cache | Codex reads `~/.codex/plugins/cache/fusengine-codex/<plugin>/<version>/`; report a source fix as "not deployed" until the release reaches the cache |
| Codex app start re-syncs the plugin cache from the stale clone `~/.codex/.tmp/marketplaces/fusengine-codex` (old design-expert / ai-pilot / codex-rules) and rewrites `~/.codex/agents` | Check `ls` of the cache versions (+ `diff -r` vs source) before each run and again ~5 min in; deploy only once the app is up; never restart the app during a run |
| `bun run sync:agents` used to deploy a design run | Never for design runs. Deploy = backup tgz of the cache folders, copy `plugins/<p>` source into `~/.codex/plugins/cache/fusengine-codex/<p>/<version>/`, patch the versions in the installed `.toml` files |
| A design run praised on metrics (rounds, figures, gate passes) | Judge design only by capture vs krazmail.app / fiduplex.ch (and the accepted baseline design-expert 2.1.97), side by side, mobile included |
| Owner's direct observation vs an older benchmark | The owner's observation wins; never re-gate an owner model decision behind a new benchmark |
| A page that looks shared with claude-plugins is copied over and loses a Codex-only line | Compare it with the Claude source at the ported ref before copying, keep the Codex line, then run `three-way.ts --verify` |
| Real Codex test with the real `HOME`: a child agent received "KNOWN PROJECT ISSUES" notes from other projects | Run with a throwaway `HOME` and `CODEX_HOME`, sandbox `workspace-write`; the isolated runs had no such notes |
| A child agent at depth 1 cannot launch `sniper` and stopped after its first file on `SNIPER VALIDATION REQUIRED` | A reminder, not a block (rule 08; Codex-only paragraph, keep it in the next port): the child finishes and reports it, the lead runs `sniper` at the end |
| `sandbox_mode` in an agent TOML taken as a write barrier | It does not override the parent session, whose sandbox the agent inherits; to block writes, set the parent session to read-only |
| An agent printed real API keys by starting a shell without `env -i` (the shell loads them) | Every test or probe that starts a process passes an explicit environment: `env -i` in a shell, the full `env` option in code. Fake keys only; print names, never values |
| `approval_policy = "untrusted"` written to `config.toml`: Codex 0.179 refuses to load it, and so does every Codex call of the installer | Offer only values Codex accepts; `config-sanitize.ts` removes it before any Codex call. `trust_level = "untrusted"` is another key and stays valid |
| `codex mcp add <name> --url <url>` in a test starts an OAuth login and opens a browser | Never use it in a test. Write the table by hand in the throwaway `config.toml`, or use `codex mcp add <name> -- <command>` |
