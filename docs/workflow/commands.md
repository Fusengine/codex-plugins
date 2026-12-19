# Commands

36 command files across 10 plugins.

Codex removed custom prompts (documented as deprecated; the support was removed
from the CLI, see [custom prompts](https://developers.openai.com/codex/custom-prompts)),
so `/prompts:<name>` no longer works. The installer still links these Markdown
files into `~/.codex/prompts`, and they are kept here as reference workflows.
To run one, ask for it in plain words ("run the apex-quick flow on this fix").
Where a skill with the same name exists, name it directly: `$commit-pro:commit`,
`$memory-neural:memory`.

## ai-pilot

| Command file | Description |
|---------|-------------|
| `apex` | Full APEX workflow. |
| `apex-quick` | Quick flow for a trivial 1-3 line change: one delegated agent, eLicit, an executed real check, then sniper. No Analyze trio; the real check replaces the challenger. |
| `cleanup-context` | Clean and consolidate Codex context state. |
| `create-pull-request` | Generate a PR description and creation flow. |
| `deep-code-analysis` | Comprehensive codebase investigation. |
| `epct` | Explore-Plan-Code-Test workflow. |
| `explain-architecture` | Architecture explanation and diagrams. |
| `fix-pr-comments` | Resolve PR review comments. |
| `prisma-optimize` | Prisma query optimization workflow. |
| `run-tasks` | Execute GitHub issue tasks with EPCT. |
| `update-harness` | Update the shared `@fusengine/harness`, audited before the version is advanced. |
| `watch-ci` | Monitor and triage CI failures. |

## cartographer

| Command file | Description |
|---------|-------------|
| `map` | Display and optionally enrich ecosystem maps. |

## changelog-watcher

| Command file | Description |
|---------|-------------|
| `watch` | Scan Codex changes and plugin compatibility. |

## commit-pro

| Command file | Description |
|---------|-------------|
| `amend` | Amend the last commit safely. |
| `chore` | Create a chore commit. |
| `commit` | Smart conventional commit workflow. |
| `docs` | Create a documentation commit. |
| `feat` | Create a feature commit. |
| `fix` | Create a bugfix commit. |
| `refactor` | Create a refactor commit. |
| `test` | Create a test commit. |
| `undo` | Undo or revert the last commit safely. |
| `wip` | Create a WIP checkpoint commit. |

## design-expert

| Command file | Description |
|---------|-------------|
| `audit-design` | Audit an existing design. |
| `design` | Run the full design pipeline. |
| `design-component` | Generate one component from existing tokens. |
| `design-mobile` | Create iOS or Android mockups and handoff specs. |
| `design-page` | Add a page using an existing design system. |

## lessons

| Command file | Description |
|---------|-------------|
| `lessons` | Read or append project lessons. |
| `lessons-compact` | Merge duplicate and superseded project lessons. |

## memory-neural

| Command file | Description |
|---------|-------------|
| `memory` | Search, store, consolidate, and inspect memory. |

## motion-expert

| Command file | Description |
|---------|-------------|
| `motion` | Produce a short product film from a brief. |

## prompt-engineer

| Command file | Description |
|---------|-------------|
| `prompt` | Create, optimize, review, or design prompts. |
| `prompt-history` | Manage prompt history and versions. |

## security-expert

| Command file | Description |
|---------|-------------|
| `scan` | Run a comprehensive security audit. |
