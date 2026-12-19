# delegation.* keys (Hermes 1.0.7)

The `delegation` defaults block of `hermes_cli/config_defaults.py` is identical
at v1.0.2 and v1.0.7; between the two only the docs changed (leaf block list,
stop action, `max_summary_chars`). Statements below marked "at 1.0.2" were
re-checked at 1.0.7 and still hold.

## How a child is resolved

1. `delegation.backend` other than `default` -> the backend's route decides
   model/provider/effort; `delegation.model` / `delegation.provider` are inactive.
2. Default backend: `delegation.base_url` (+ `api_key`) wins, else
   `delegation.provider`, else the parent's provider and credentials.
   `delegation.model` applies in every case; empty = parent's model.
3. Reasoning: task route effort > `delegation.reasoning_effort` > parent's level.

With the default backend the pin is **global**: every child of every batch
runs on `delegation.model`. Per-task model choice needs `model_map` (see
backends-advanced-delegation.md) or the Kanban board.

## Keys

| Key | Default | Notes / conflicts | Source |
|-----|---------|-------------------|--------|
| `model` | empty = inherit | worker model id | delegation.md, configuration.md |
| `provider` | empty = inherit | full credential bundle via runtime provider system | same |
| `base_url`, `api_key` | unset | direct OpenAI-compatible endpoint; `api_key` falls back to `OPENAI_API_KEY` | configuration.md |
| `api_mode` | auto-detect | `chat_completions`, `codex_responses`, `anthropic_messages` | same |
| `request_overrides` | unset | dict of API kwargs + `extra_body`, honored on all branches | same |
| `fallback_providers` | unset = inherit for unpinned children | `[]` disables child fallback | same |
| `reasoning_effort` | `""` = inherit parent | supported at 1.0.2 (`none, minimal, low, medium, high, xhigh, max, ultra`; a task route's effort wins over it); absent from the delegation key lists of configuration.md, delegation.md and the example file, but present in the code defaults and named in the models guide, so verify with `hermes config get delegation.reasoning_effort` (stderr notice = this build may not read it) | hermes_cli/config_defaults.py (`delegation.reasoning_effort`, "Subagent effort"), agent/subagents/config.py, user-guide/configuring-models.md |
| `max_spawn_depth` | `1` (flat) | floor 1, **no ceiling** (configuration.md, delegation.md and the example file agree at 1.0.2; the old "1-3, clamped" wording is gone). Cost is the limit: stay at 1 or 2. The runtime decides from depth which children may delegate; `delegate_task` has no `role` parameter (a legacy `role` is accepted and ignored) | delegation.md, configuration.md |
| `orchestrator_enabled` | `true` | `false` forces every child to leaf | delegation.md |
| `max_concurrent_children` | **10** (delegation.md, configuration.md and the example file agree at 1.0.2; the older "3" in configuration.md is gone) | floor 1, no ceiling; over-limit batch = tool error, not truncation; values above 10 multiply API cost -> still **set explicitly** so the value is yours | delegation.md, configuration.md |
| `max_iterations` | **unlimited** (`null`) since v1.0.0 (was 250, 50 before that) | tool-calling turns per child; same values as `agent.max_turns` (positive int caps; `null`, `"unlimited"`, `"none"`, `"inf"`, `0`, `-1` = no limit); not a per-call parameter. A capped child that runs out returns `exit_reason: max_iterations`, `truncated: true`. Stuck children are stopped by the inactivity guards, not by a count | delegation.md |
| `auto_resume` | `false` | opt-in: the gateway continues children stopped by a restart, crash or usage limit, at most 2 attempts each, and the parent hears once at the end; **spends tokens unattended**. Off = continue by hand with `delegate_task(action="continue", subagent_id=..., message=...)` | delegation.md |
| `auto_resume_deadline_minutes` | `360` | with `auto_resume`: give up (one failure to the parent) this long after a child's first stop | delegation.md |
| `resumable_ttl_hours` | `48` | how long a stopped child stays continuable (its worktree is kept from the startup sweep) | delegation.md |
| `max_resumable` | `32` | per profile, children whose worktree stays pinned; the oldest beyond it loses its pin | delegation.md |
| `child_timeout_seconds` | `0` (no cap) | positive = inactivity cap, floor 30 s; stale-heartbeat monitor always on (450 s idle, 1200 s in a tool) | delegation.md |
| `subagent_auto_approve` | `false` | dangerous command in a child: `false` auto-denies, `true` approves once | cli-config.yaml.example |
| `inherit_mcp_toolsets` | `true` | keep parent's MCP toolsets when child toolsets are narrowed; `false` = strict | cli-config.yaml.example, delegation.md (What a worker can inherit and return) |
| `max_summary_chars` | `24000` | hard ceiling on one child's returned summary (the dynamic budget of the parent's remaining context still applies); `0` removes only the static cap; trimmed text spills to `~/.hermes/cache/delegation/` with a read_file footer, so have workers write big results to a file and return its path | hermes_cli/config_defaults.py, delegation.md (documented at 1.0.7) |
| `worktree_isolation` | `false` | each child gets its own git worktree (local backend + git only) | configuration.md |
| `independent_completions` | `false` | each task returns as it finishes | delegation.md |
| `gateway_mode` | `auto` | `auto`, `inline`, `background` for messaging chats | configuration.md |
| `oneshot_max_children` | `2` | cap for `hermes chat -q` one-shot runs; `0` = unlimited | configuration.md |
| `prefix_stagger_seconds` | `0` | prompt-cache warm-up for batches: siblings start when the first child's response starts streaming; `N` (max 60) only caps that wait, it is not a fixed stagger (v0.23.0; wording of 1.0.2) | configuration.md |
| `compression_threshold_tokens` | `0` | absolute compaction trigger cap for children, >= 16000 | delegation.md |
| `backend` | `default` | `default`, or a plugin backend (`model_map`, `profile_routes`) | delegation.md |
| `backends.<name>` | - | per-backend settings | delegation.md |

## Verify what Hermes reads

```bash
hermes config get delegation.max_concurrent_children
hermes config get delegation.max_spawn_depth
hermes config get delegation.reasoning_effort   # stderr notice = this build may not read it
```

## What children inherit

- Project context file of the parent's resolved workspace (same priority and
  caps as the main agent). **Not** SOUL.md, not the parent's conversation.
- Tools of the parent minus blocked ones: leaves cannot call `delegate_task`,
  `clarify`, `memory`, `send_message`, `cronjob_manage`, `desktop_project`
  (`agent/subagents/toolsets.py` `DELEGATE_BLOCKED_TOOLS`; the delegation page names
  `desktop_project` from 1.0.7); a child above the leaf
  depth (`max_spawn_depth` >= 2) keeps `delegate_task`. Both keep `execute_code`.
- With `prompt_caching.cache_ttl: auto`, subagents, cron and one-shot runs use the
  5-minute cache tier; they warm only while a tool runs and never compact at the
  cache edge. Sibling subagents of one parent share a prompt cache.
- Children are durable since v1.0.0: a child stopped by a restart, crash or usage
  limit is `resumable` for `resumable_ttl_hours` (see `auto_resume`); a finished child
  can get a follow-up with `delegate_task(action="continue", subagent_id=..., message=...)`.
  A continue counts as a dispatch: `max_concurrent_children`, `max_spawn_depth` and a
  closed chat refuse it like a spawn. Not offered in one-shot or managed worker sessions.
- One child can be stopped with `delegate_task(action="stop", subagent_id=...)` (its
  synchronous workers are interrupted first; it returns `status="interrupted"` with its
  last message as `summary`); `/stop` or closing the owning session ends every background
  child (delegation.md, Lifetime and Durability).

## Sources

- https://hermes-agent.nousresearch.com/docs/user-guide/features/delegation (Max Iterations, Resumable after a restart, Automatic resume, Depth Limit)
- https://hermes-agent.nousresearch.com/docs/user-guide/configuration (Delegation, Iteration Budget, Prompt caching)
- https://raw.githubusercontent.com/NousResearch/hermes-agent/v1.0.7/cli-config.yaml.example (`delegation:`)
- https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.0 (Subagents: "No step cap", "survive restarts and crashes"; Upgrade notes)
- https://github.com/NousResearch/hermes-agent/blob/v1.0.7/tools/delegate_task_tool.py (per-task `role` is legacy and ignored)
