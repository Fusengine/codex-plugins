---
name: hermes-extend
description: Use when extending Hermes Agent - writing or installing Hermes skills (SKILL.md format, ~/.hermes/skills, agent-created skills, skill_manage, curator, skills.write_approval), installing and managing plugins (catalog, plugins.enabled, auto-update, pinned refs), choosing a memory provider plugin, adding MCP servers (mcp_servers, trust, tool filters, spend limits), browser automation with browser_exec, or deciding between a skill and a script. Not for messaging adapters (hermes-gateways), approvals and sandboxing (hermes-security) or core config (hermes-core).
---

<objective>
Give a Hermes Agent profile new abilities the supported way: Hermes skills
(procedures loaded on demand), plugins from the catalog (tools, hooks, memory
providers, platform and backend plugins), MCP servers (external tools), and the
`browser_exec` browser - and know when a deterministic script beats all of
them. Every key and command below was read in the official 1.0.7 docs and source.
</objective>

# Hermes Extend

## Freshness check

Before writing or changing any Hermes config, run `hermes --version` and
`hermes update --check`, then read
https://github.com/NousResearch/hermes-agent/releases/latest. If the installed
or latest version is newer than 1.0.7, read every release note since 1.0.7
("Upgrade notes" first) and adjust; patch tags defer their notes to the next
minor, so until it is published compare the tagged sources (hermes-core
`release-watch.md`). Never apply guidance from this skill to a newer version
without that check.

## Decision map

| Question | Load |
|----------|------|
| Write, install, lock, approve or share a Hermes skill | [skills-system.md](references/skills-system.md) |
| Install / enable / update / pin a plugin; pick a memory provider | [plugins-memory.md](references/plugins-memory.md) |
| Add an MCP server, filter its tools, gate its writes or costs | [mcp.md](references/mcp.md) |
| The agent must click, fill or scrape a web page | [browser.md](references/browser.md) |
| Skill, script, cron script, plugin or MCP? | [skill-vs-script.md](references/skill-vs-script.md) |
| Ready-to-fill files | [templates/hermes-skill-template.md](references/templates/hermes-skill-template.md) (copy to `~/.hermes/skills/<category>/<name>/SKILL.md`), [templates/extend-config.yaml](references/templates/extend-config.yaml) |

## What changed recently (v0.22.0 - v1.0.7)

- v1.0.0: the MCP catalog is gone (`hermes mcp install|catalog|picker` only print
  `hermes mcp add`); `/mcp` is the picker; `/reload-mcp` and `/reload-skills` are
  `/reload mcp` and `/reload skills`; `skills.index_desc_limit` (60-1024, default
  60) sets how much of each skill description the model sees; ByteRover and
  RetainDB left core for Hermes Labs plugins; six messaging platforms became
  plugins; catalog 2,918 entries, Verified tier 20; `hermes plugins config <name>`.
- Built-in skills 58 -> 44 (Word/PowerPoint/Excel merged into `microsoft-office`);
  `hermes curator lock <skill>` forbids any agent rewrite, even in YOLO.
- Memory providers (Honcho, Supermemory, Hindsight, Mem0, OpenViking,
  Holographic) moved to catalog plugins in v0.23.0; ByteRover and RetainDB
  followed in v1.0.0, so core ships none.
- Plugin catalog ~600 -> 1,050+ entries, Verified tier, `hermes plugins update`
  for all. `plugins.auto_apply` was opt-in (`false`) up to 1.0.2 and is **on by
  default in 1.0.7** (`hermes_cli/config_defaults.py:1666`): the gateway checks
  every `plugins.auto_update_check_hours` (24; `0` disables the check and
  auto_apply) and applies catalog and tracked-Git plugin updates through the
  same security scan, unattended; a widened catalog pin or new capabilities are
  never accepted unattended. Turn it off with `hermes plugins auto-update off`
  or `plugins.auto_apply: false`. Pinned, manual, drifted and pip-distribution
  rows are not managed by it. On a profile that acts for an owner, decide this
  explicitly (hermes-security supply-chain point).
- MCP: per-tool prices (`tool_costs`) and per-chat `spend_limit` that asks even
  in YOLO; `hermes mcp serve` became the `mcp-serve` plugin.
- Browser: only `browser_exec` drives the browser; the ten old `browser_*`
  tools and agent-browser were removed - rewrite any skill or toolset list that
  names them.

## Critical rules

1. **Never name a tool, key or plugin you have not seen** in the docs, the
   plugin catalog (`hermes plugins search`) or the source. There is no MCP
   catalog any more: add servers with `hermes mcp add`.
2. **Third-party code is opt-in.** Installing a plugin does not enable it;
   `plugins.enabled` (or `--enable`) is the consent step. Read the plugin's
   declared capabilities before installing, and the exact command or URL of an
   MCP server before `hermes mcp add`.
3. **Agent-written skills are unreviewed procedures.** On any profile that acts
   for an owner, set `skills.write_approval: true` and lock hand-curated skills
   with `hermes curator lock <skill>`.
4. **Untrusted MCP servers get `trust: untrusted`** so every write-capable call
   asks first; `tools.include` keeps the surface minimal.
5. **One external memory provider per profile**, chosen by `memory.provider`;
   built-in `MEMORY.md` / `USER.md` stay on alongside it.
6. **Deterministic, repeatable, side-effecting work is a script**, not a skill
   ([skill-vs-script.md](references/skill-vs-script.md)).

## Sources

- https://hermes-agent.nousresearch.com/docs/user-guide/features/skills
- https://hermes-agent.nousresearch.com/docs/developer-guide/creating-skills
- https://hermes-agent.nousresearch.com/docs/user-guide/features/plugins
- https://hermes-agent.nousresearch.com/docs/user-guide/features/memory-providers
- https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp
- https://hermes-agent.nousresearch.com/docs/reference/mcp-config-reference
- https://hermes-agent.nousresearch.com/docs/user-guide/features/browser
- https://github.com/NousResearch/hermes-agent/releases/tag/v0.23.0
- https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.0 (Plugins, Skills & MCP; Upgrade notes)
