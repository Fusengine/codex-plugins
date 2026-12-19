# Stack

## Runtime and language

- Bun, `engines.bun >= 1.2.15` (installed locally: 1.4.4); `"type": "module"`.
- TypeScript (`typescript ^7.0.2`, `tsconfig.json` at the root); no build step — scripts run with `bun run`.
- Target: Codex CLI (last real run on `codex-cli 0.179.0`, 2026-12-19).

## Key dependencies (`package.json`)

| Package | Spec | Why |
|---|---|---|
| `@fusengine/harness` | `0.1.126` (exact pin) | Runs every plugin hook; version mirrored in `HARNESS_VERSION` |
| `smol-toml`, `@iarna/toml` | caret | TOML parse/emit for agents and `config.toml` |
| `yaml` | caret | Frontmatter parsing |
| `@clack/prompts` | caret | Installer prompts |
| `cheerio`, `fast-xml-parser`, `lighthouse`, `chrome-launcher` | caret | SEO plugin tooling |

Pins of `@fusengine/harness` are always exact (`"X.Y.Z"`): on a `0.x` package `^0.1.85` resolves any `0.1.x`.

## Model fleet (since 2026-11-18)

| Tier | Model / effort | Count |
|---|---|---|
| `DEFAULT` | `gpt-6.2-sol` / `medium` | 29 |
| `JUDGE` | `gpt-6.2-sol` / `high` | 7 |
| `DESIGN` | `gpt-6.3-astra` / `medium` | 1 (`design-expert`, since 2026-12-19) |
| `NON_CORE` | `gpt-6.1-terra` / `medium` | 8 |
| `SECURITY` | `gpt-6.2-sol` / `high` | 1 (`security-expert`, since 2026-12-19) |

`max` retired for all 46 agents (`docs/decisions.md` 2026-12-06); `design-expert` is the one agent on `gpt-6.3-astra` (`docs/decisions.md` 2026-12-19); never `ultra`. Coordinator (owner's own session): `gpt-6.2-sol` / `medium`, outside the TOML policy. Canonical text and agent names: `docs/workflow/agents.md` § Model Policy; code of record: `AGENT_TIERS` + `TIER_PROFILES` in `scripts/lib/agent-toml.ts`. Any tier change needs a dated owner decision quoted in the task PRD (`codex-rules` rule 03, rule 12).

## Versions of record

- Suite and per-plugin versions: `.agents/plugins/marketplace.json` and each `plugins/<p>/.codex-plugin/plugin.json`.
- Release history: `CHANGELOG.md` (append-only).
