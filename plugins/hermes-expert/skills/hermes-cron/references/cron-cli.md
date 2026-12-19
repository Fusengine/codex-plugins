# hermes cron - commands and flags (1.0.7)

Three equivalent doors: the CLI (`hermes cron ...`), chat (`/cron add|edit|list|pause|resume|run|remove`),
and the agent tool `cronjob_manage` (old name `cronjob` still works). Jobs are
stored per profile in `~/.hermes/cron/jobs.json`; use `hermes -p <profile> cron ...`
for a named profile.

## Lifecycle

```bash
hermes cron list
hermes cron create "<schedule>" "<prompt>" [flags]     # alias: add
hermes cron edit <job_id_or_name> [flags]
hermes cron pause <job_id_or_name>
hermes cron resume <job_id_or_name>                     # a slot due while paused fires once (or is skipped per catch-up policy)
hermes cron resume <job_id> --at <ISO-8601 time>        # re-arm a one-shot that already fired (exactly one of --at / --run-now)
hermes cron resume <job_id> --run-now
hermes cron run <job_id_or_name>                        # runs NOW and delivers to the real target; works while paused
hermes cron cancel <job_id_or_name> [--reason "..."]    # stop the run in flight; schedule untouched (v0.23.0)
hermes cron remove <job_id_or_name>                     # delete; also cancels a live run
hermes cron status                                      # scheduler alive? next run? OVERDUE?
hermes cron runs [job_id] --limit 20                    # execution history
hermes cron incidents [--state alerted]                 # durable failure records; `incidents ack <id>`
hermes cron notepad <job_id> [list|get|set|delete] [key] [value]   # per-job durable key/value notes (use the job id, not the name)
hermes cron doctor                                      # read-only fleet check, exit 1 on findings
hermes cron tick                                        # run due jobs once and exit
hermes pause [--reason "..."] / hermes resume           # global emergency stop (all cron, kanban, gateway turns)
```

## create / edit flags

| Flag | Meaning |
|------|---------|
| `--name "<name>"` | human name usable instead of the id |
| `--skill <name>` (repeatable) | attach skills; on edit, repeated `--skill` replaces the list |
| `--add-skill`, `--remove-skill`, `--clear-skills` | edit only |
| `--workdir <abs dir>` | run inside that directory: project context file loaded, tools use it as cwd; `""` on edit clears |
| `--timezone <Area/City>` | wall-clock zone for this job; `""` on edit inherits the profile `timezone:` |
| `--reasoning-effort <level>` | `none, minimal, low, medium, high, xhigh, max, ultra`; `""` on edit clears; no effect on no-agent jobs; not settable by the agent tool |
| `--model <id> --provider <p>` | pin an explicit model |
| `--pin` / `--unpin` | lock the current main model onto the job / release |
| `--catch-up on\|off` | per-job missed-run policy (v0.23.0) |
| `--grace-minutes <0-1440>` | catch-up window for cron expressions; `0` = never catch up; `""` restores the computed window |
| `--continuity` / `--no-continuity` | recurring jobs: each run sees the previous run's output and is told not to repeat it; `--no-continuity` toggles it off on edit (official cron page; code: hermes_cli/cron.py L780, L795) |
| `--deliver <target[,target]>` | where the final response goes (see schedules-delivery.md) |
| `--no-wrap-response` | deliver this job's output raw, without the "Cronjob Response" header/footer; `edit` also takes `--wrap-response` (force the wrapper) and `--inherit-wrap-response` (follow `cron.wrap_response` again). Global default: `cron.wrap_response: true`. The `cronjob_manage` tool takes `wrap_response: on\|off\|inherit` (v1.0.0, cron page) |
| `--paused [--paused-reason "..."]` | create disabled (safe canary) |
| `--script <file>` | script under `$HERMES_HOME/scripts/` (file, never a command line) |
| `--no-agent` | script-only job: stdout delivered verbatim, zero LLM calls, empty stdout = silent |
| `--interpreter <python path>` | pin a user venv for a Python script |
| `--schedule`, `--prompt` | edit only: change schedule or prompt |

The `repeat` count (default 1 for one-shots, forever otherwise) is exposed on
the `cronjob_manage` tool (`repeat=5`); a CLI flag for it is not shown in the docs.

## Model resolution at fire time

per-job pin (`--model/--provider` or `--pin`) -> `cron.model` / `cron.model_provider`
-> main model at that moment. The agent cannot point a job at a different
model; pins are user-owned.

```bash
hermes config set cron.model "<CRON_MODEL_ID>"   # fleet default for unpinned jobs
```

## Limits that matter

- Cron sessions cannot create cron jobs (management tools disabled inside a run).
- A cron run is an unattended turn: since v1.0.0 it cannot `gh pr merge`,
  create/delete releases, write through `gh api`, or push to `main`/`master`
  while `approvals.cron_mode` is `deny` (hermes-security approval-model.md).
- A run that spans a gateway restart delivers once; `hermes cron run` exits
  non-zero for a known synchronous failure (cron page, v1.0.0).
- `hermes cron run` is not a dry run: it claims the job, runs it through the
  same body as the scheduler (execute, save output, deliver, mark) and prints
  `Ran now: succeeded|failed`; a job dispatched to a background worker prints
  `Running in background` with no verdict, and a skipped request says why (else
  `It will run on the next scheduler tick`). It is an extra fire: the schedule
  and the `repeat` count are untouched. `hermes_cli/cron.py` `_job_action`,
  `tools/cronjob_tools.py` `_action_run` at v1.0.7; the v1.0.2 help line still
  said "next scheduler tick".
- The notepad (`hermes cron notepad <job_id> ...`) is injected into the job's
  prompt on every run: **never store a secret in it**. 16 KiB per value, 64 KiB
  per job including keys (`cron/notepad.py`), cleared when the job is removed.
  Run documents under `cron/output/<job_id>/` are separate (newest 50 kept,
  `cron.output_retention`).
- The agent does not send messages from a cron prompt; the final response is
  delivered to `--deliver`.
- Script jobs get a sanitized environment: provider keys are **not** inherited.
- `cron.max_parallel_jobs` caps total concurrency.

## Sources

- https://hermes-agent.nousresearch.com/docs/user-guide/features/cron
- https://hermes-agent.nousresearch.com/docs/reference/cli-commands (`hermes cron`, `hermes pause`)
- https://github.com/NousResearch/hermes-agent/releases/tag/v0.23.0 (Stop a running cron job, `--catch-up on|off`)
- https://github.com/NousResearch/hermes-agent/releases/tag/v0.22.0 (`cronjob` -> `cronjob_manage`)
- https://github.com/NousResearch/hermes-agent/blob/v1.0.7/apps/docs/content/en/user-guide/features/cron.md (`run`, `resume --at|--run-now`, `notepad`, `--no-wrap-response`, `cron.wrap_response`)
- https://github.com/NousResearch/hermes-agent/blob/v1.0.7/apps/docs/content/en/reference/cli-commands.md (`hermes cron`)
- https://github.com/NousResearch/hermes-agent/blob/v1.0.7/hermes_cli/subcommands/cron.py (flags), `hermes_cli/cron.py`, `tools/cronjob_tools.py`, `cron/notepad.py`
- https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.0 (Cron and Kanban: `--no-wrap-response`, `cron_fresh_thread_per_run`; unattended turns cannot ship code)
