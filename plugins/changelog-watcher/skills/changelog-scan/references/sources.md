---
name: sources
description: Official Codex documentation URLs and fetch strategies
when-to-use: When fetching Codex updates from official sources
keywords: urls, docs, changelog, fetch, codex
priority: high
related: templates/changelog-report.md
---

# Codex Documentation Sources

## Primary Sources

| Page | URL | Content |
|------|-----|---------|
| Releases | `github.com/openai/codex/releases` | Release notes per tag |
| Changelog | `learn.chatgpt.com/docs/changelog` (no `.md` twin) | Release notes |
| Docs Index | `learn.chatgpt.com/docs/llms.txt` | All pages list |
| Hooks | `learn.chatgpt.com/docs/hooks.md` | Hook API reference |
| Plugins | `learn.chatgpt.com/docs/build-plugins.md` | Building plugins |
| Skills | `learn.chatgpt.com/docs/build-skills.md` | Skill format |
| Subagents | `learn.chatgpt.com/docs/agent-configuration/subagents.md` | Agent config |
| CLI | `learn.chatgpt.com/docs/codex/cli.md` | Codex CLI |
| MCP | `learn.chatgpt.com/docs/extend/mcp.md` | MCP server config |
| Configuration | `learn.chatgpt.com/docs/config-file/config-reference.md` | Every `config.toml` key |

## Fetch Strategy

1. Start with `llms.txt` to detect new pages
2. Read the GitHub releases for version updates (command in the skill)
3. Fetch API pages (hooks, plugins, skills) for schema changes
4. Compare page count/content with last check

## New Page Detection

If `llms.txt` has new URLs not in previous check:
- New page = likely new feature
- Tag as `[NEW]` in report
- Fetch and analyze the new page
