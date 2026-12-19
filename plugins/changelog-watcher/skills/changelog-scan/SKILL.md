---
name: changelog-scan
description: "Use when checking for new Codex versions, features, or changes since the last known release."
---

<objective>
Reads the Codex releases from GitHub (`openai/codex`; `learn.chatgpt.com/docs/changelog` as fallback), parses version tags and per-version changes (features/fixes/breaking), compares against the last known version recorded in the state file (`~/.codex/fusengine/logs/00-changelog/<date>-state.json`), and generates a structured update report using `references/templates/changelog-report.md`.
</objective>

# Changelog Scan Skill

## Overview

Fetches and analyzes the official Codex changelog to detect new versions and changes.

## Data Sources

| Source | URL | Method |
|--------|-----|--------|
| Releases | github.com/openai/codex/releases | `gh api`, then the changelog page |
| Changelog | learn.chatgpt.com/docs/changelog (no `.md` twin) | browser_fetch |
| Docs Index | learn.chatgpt.com/docs/llms.txt | browser_fetch |
| Hooks Ref | learn.chatgpt.com/docs/hooks.md | browser_fetch |
| Plugins Ref | learn.chatgpt.com/docs/build-plugins.md | browser_fetch |
| CLI Ref | learn.chatgpt.com/docs/codex/cli.md | browser_fetch |

## Workflow

1. **Fetch** the last 10 stable releases, newest first:
   `gh api 'repos/openai/codex/releases?per_page=100' --jq '[.[] | select(.prerelease | not)][0:10][] | {tag_name, published_at, body}'`
   Alpha tags are pre-releases and are filtered out. Without `gh`, read `https://learn.chatgpt.com/docs/changelog` with `browser_fetch`. Never use the harness `changelog` command here: it reads another product's changelog.
2. **Parse** version numbers and release dates
3. **Extract** changes per version (features, fixes, breaking)
4. **Compare** with the last known version: the one the caller gives (`--since`), else the most recent state file, else the installed `codex --version`
5. **Generate** report using templates/changelog-report.md

## Version Detection

Parse patterns from changelog:
- `rust-vX.Y.Z` - Release tag (`### Codex CLI X.Y.Z` on the changelog page)
- `## New Features` - Features section
- `## Bug Fixes` - Fixes section
- No dedicated breaking section is guaranteed: look for removed, renamed or deprecated items in every section

## State File

Location: `~/.codex/fusengine/logs/00-changelog/{date}-state.json` (same path as `rules/watcher-rules.md`)

## References

- [Sources Reference](references/sources.md)
- [Report Template](references/templates/changelog-report.md)
