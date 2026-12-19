---
name: hermes-delegation
description: Use when configuring how a Hermes Agent spawns subagents - delegation.* keys (model, provider, max_spawn_depth, max_concurrent_children, reasoning_effort, timeouts), delegation.backend with the advanced-delegation plugin (model_map, profile_routes), manager/worker topologies and their cost. Not for scheduled jobs (hermes-cron), separate long-lived agents on their own channels (hermes-core profiles, hermes-gateways), or approval policy (hermes-security).
---

<objective>
Configure Hermes Agent 1.0.7 subagent delegation (`delegate_task`): which
model and provider children run on, how deep and how wide the tree may grow,
how a manager spawns temporary workers, how stopped children are continued
(`action="continue"`, `delegation.auto_resume`), the pluggable backends
(`delegation.backend`, official `advanced-delegation` plugin with `model_map`
and `profile_routes`), and what each choice costs. Flags every place where the
docs and the source disagree so the reader sets the value explicitly.
</objective>

# Hermes Delegation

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
| Which `delegation.*` key, default, conflict | [delegation-keys.md](references/delegation-keys.md) |
| Per-task model choice or "subagent as another profile" | [backends-advanced-delegation.md](references/backends-advanced-delegation.md) |
| Manager -> workers design, depth, spend | [topology-cost.md](references/topology-cost.md) |
| Copy-paste config | [templates/](references/templates/) |

## Critical rules

1. **Subagents know nothing.** Each child starts a fresh conversation with only
   the `goal` and `context` the parent writes, plus the workspace project
   context file (`.hermes.md` > AGENTS.md > ...). **SOUL.md is excluded.**
2. **Default is flat.** `delegation.max_spawn_depth` defaults to `1`: children
   are leaves and cannot delegate. One level (manager -> temporary workers) is
   the recommended pattern.
3. **Set limits explicitly.** At 1.0.2 and 1.0.7 the docs agree: `max_concurrent_children`
   defaults to 10 and `max_spawn_depth` to 1 (no ceiling). **`max_iterations` is
   unlimited by default since v1.0.0** (the 250-turn cap is gone): set a positive
   integer if a child must be capped. Write the values you want so they stay
   yours when defaults move.
4. **Stopped children can be continued.** `delegate_task(action="continue",
   subagent_id=..., message=...)` follows up a finished or stopped child on its
   own transcript and worktree; `delegation.auto_resume: true` (default off)
   makes the gateway do it for children stopped by a restart, crash or limit,
   at most twice each. It spends tokens unattended: opt in per profile.
   `delegation.reasoning_effort` is supported at 1.0.2 and 1.0.7 (code default `""` =
   inherit) but missing from the documented delegation key list; a `model_map`
   option's `reasoning_effort` wins over it. Verify with
   `hermes config get delegation.reasoning_effort`.
5. **Backends fail closed.** A `delegation.backend` whose plugin is missing
   returns a tool error; no child starts on another route.
6. **`profile_routes` lends credentials.** A listed profile's keys, SOUL.md and
   terminal policy are used by this profile's children. List only profiles you
   accept to share.
7. **Leaves cannot** call `delegate_task`, `clarify`, `memory`,
   `send_message`, `cronjob_manage`, `desktop_project`. Both roles keep `execute_code`. There is no
   `role` parameter: the runtime decides from depth.

## Quick start

```bash
hermes config set delegation.model "<WORKER_MODEL_ID>"
hermes config set delegation.provider "<PROVIDER>"
hermes config set delegation.max_spawn_depth 1
hermes config set delegation.max_concurrent_children 10
hermes config get delegation.max_concurrent_children
```

Watch running children with `/agents` or Ctrl+T (classic CLI also F6), and
their transcripts under `~/.hermes/cache/delegation/live/` (kept 7 days).

## Sources

- https://hermes-agent.nousresearch.com/docs/user-guide/features/delegation
- https://hermes-agent.nousresearch.com/docs/user-guide/configuration (Delegation)
- https://raw.githubusercontent.com/NousResearch/hermes-agent/v1.0.7/cli-config.yaml.example (`delegation:`)
- https://github.com/NousResearch/hermes-agent/blob/v1.0.7/tools/delegate_task_tool.py (legacy `role` ignored)
- https://hermes-agent.nousresearch.com/docs/developer-guide/delegation-provider-plugin
- https://github.com/NousResearch/hermes-agent/releases/tag/v0.23.0 (pluggable delegation)
- https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.0 (Upgrade notes: no step cap; Subagents survive restarts and crashes)
