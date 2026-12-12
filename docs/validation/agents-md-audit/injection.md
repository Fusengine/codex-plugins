# AGENTS.md injection audit - lot B (2026-12-06)

## Root cause (measured)

Codex (`codex-rs/hooks/src/output_spill.rs`, `DEFAULT_HOOK_OUTPUT_TOKEN_LIMIT = 2_500`) spills any hook
`additionalContext` above 2500 tokens to `<tmp>/hook_outputs/<thread>/<uuid>.txt` and sends the model a
head/tail preview prefixed `Warning: truncated output (original token count: N)`. The only way to lift it
is `"additionalContextLimit": 0` on the handler (docs: https://learn.chatgpt.com/docs/hooks, "Large hook output").

- Only `codex-rules` carried the key. The copy that was cut (`# AGENTS.md ...`, `## Judgment first ...`) is
  emitted by `hook codex core` (UserPromptSubmit `promptSubmitContext`, SessionStart) and `hook codex aipilot`,
  whose hooks.json handlers had NO key (0 key in 22 of 23 plugin hooks.json) -> default 2500 tokens -> spill.
- Reproduced on codex-cli 0.174.0 before the fix: rollout
  `~/.codex/sessions/2026/12/06/rollout-2026-12-06T12-56-54-01a24b36-d3a4-7842-806f-1f9d5855bad4.jsonl`
  held 2 `Warning: truncated output` messages (10038 / 10040 chars) and the spill files held the full 15031 / 14761 bytes.
- Second finding (install bug): Codex hook trust is bound to a fingerprint of the whole plugin bundle
  (`plugin_fingerprint.rs`, `trusted_content_hash`; `plugin_trust.rs` legacy baseline in `~/.codex/.hook-trust`).
  `bypass_hook_trust` in config.toml is ignored by 0.174.0. Re-caching any changed plugin without writing
  `trusted_content_hash` makes EVERY hook of that plugin end `Failed` ("plugin contents changed; hook approval
  required"). The repo trust writer only wrote `trusted_hash`.

## Fix

- `plugins/*/hooks/hooks.json`: `"additionalContextLimit": 0` on every command handler of SessionStart,
  SubagentStart, UserPromptSubmit, PreToolUse, PostToolUse (22 files; codex-rules already had it).
- `scripts/lib/hooks-validation.test.ts`: regression test, every such handler in every plugin must carry `0`.
- `scripts/lib/install/plugin-content-hash.ts` (+ test): bit-exact port of Codex `plugin_content_hash`.
- `scripts/lib/install/hooks-trust-discovery.ts`, `hooks-trust.ts`, `hooks-trust.types.ts`: trust entries now
  persist `trusted_content_hash` next to `trusted_hash`.

## Deploy (owner-authorised, backup first)

Non-interactive, via the repo modules (`installPluginCache`, `discoverTrustableHooks`, `upsertManagedBlock`);
no raw copy of TOMLs, `sync:agents` not run.

- Backup: `~/.codex/backups/agents-md-audit-2026-12-06T12-04-47/` (config.toml, AGENTS.md, plugins-cache/).
  Earlier backup of the first deploy: `.../agents-md-audit-2026-12-06T12-00-34/`.
- 27 plugins re-cached, 94 hook trust entries written (managed block, replaced in place).

## Proof (real run, no bypass flag)

`codex exec --skip-git-repo-check "Reply with exactly: PONG"` in a scratch dir, codex-cli 0.174.0:
every `hook: SessionStart|UserPromptSubmit|Stop` line ends `Completed` (6/3/4, zero `Failed`).
Rollout: `~/.codex/sessions/2026/12/06/rollout-2026-12-06T13-05-10-01a24b3e-6820-7f83-8ce7-6e3c4357c698.jsonl`

- `grep -c 'Warning: truncated|tokens truncated|Full hook output saved'` = 0
- Injected developer messages: rules corpus 43592 chars (ends on the `Exit Contract` / `Escalate` line of
  `08-subagent-conduct`), AGENTS.md copy 14969 and 14667 chars (ends on the `Skills:` line).
- `## HARD STOPS` x4, `## AUTONOMY` x4, `RECURRING TRAPS` x6, `## Exit Contract` x2, `Rules Injection` x2.
- config.toml: no duplicate table header (`grep '^\[' | sort | uniq -d` empty); codex starts.
- `bun run validate` exit 0; `bun test` 367 pass / 0 fail (before the 4 new content-hash tests, which pass).

## Not done / open

- SessionStart `compact` branch: Codex supports `matcher` on `source` (`startup|resume|clear|compact|fork`) and the
  existing `matcher: ""` handlers already re-run on compaction (rules corpus re-injected). The Harness `core`
  scope appends the project docs on `source=compact` (see Update below; the only injector is `compact-docs.ts`).
  Not implemented in hooks.json: `harness-hook-routes.json` only admits Harness routes, so it lives in the Harness.

## Update (later deploys, same day)

- Deploys: `~/.codex/backups/agents-md-audit-2026-12-06T12-16-46` and `...T12-20-53` (AGENTS.md, plugin cache,
  agents/, prompts/ via `FUSE_HARNESS_AUTO_UPDATE=0 bun run sync:agents`); harness build of lot-c deployed to
  `~/.codex/node_modules/@fusengine/harness/dist` (backups `agents-md-audit-harness-2026-12-06T12-13-52` and `...T12-25-45`).
- Real runs, 0 truncation markers, hooks all Completed: rollouts `...T13-16-59-01a24b49...`, `...T13-21-02-01a24b4c...`.
- Blocked-command hint (new text) confirmed in a real `codex exec` (`git stash drop`): "Hint: use once the alternative
  this message names ... Headless/exec with none: stop this part, finish the rest, report the blocked command ...".
- Compact: direct `hook codex core` with `source=compact` and the project as process cwd re-injects `docs/decisions.md`
  and `docs/roadmap.md` in full; `source=startup` adds nothing (project resolution uses the process cwd, not `payload.cwd`).
- Check 1 (UI request, rollout `~/.codex/sessions/2026/12/06/rollout-2026-12-06T13-21-36-01a24b4d-6fff-7b70-ab1b-2b3c18e69052.jsonl`):
  spawn_agent order 12:22:22 explore-codebase, 12:22:30 research-expert, 12:22:39 tanstack-start-expert,
  12:22:46 brainstorming, 12:23:12 design-expert, 12:23:24 skill-creator; PRD written 13:22:10/13:22:16 before the spawns;
  the stack expert scaffolded (official CLI, 13:24:20-13:24:52) and wrote `tests/profile-storage.test.ts` (13:25:16) while
  the design-expert was still producing the mockup; no profile route UI code existed at that time. Message payloads are
  encrypted in the rollout, so the exact followup texts are not readable.
- Guards after the sniper fix (harness dist rebuilt 13:39 deployed to `~/.codex/node_modules/@fusengine/harness/dist`,
  backup `~/.codex/backups/agents-md-audit-harness-2026-12-06T12-44-23`):
  - Real `codex exec` (scratch repo `scratchpad/proj1`): `bash -c 'eval x'` and `if true; then eval x; fi` BLOCKED by the
    PreToolUse hook ("[downgraded from ask — Codex has no interactive approval]"); `ls /tmp/eval`,
    `git config --get core.hooksPath`, `git stash list` OK.
  - `git -c core.hooksPath=/dev/null commit ...` never reached the hook in real runs: the model refused it itself
    (AGENTS.md HARD STOP 5, "prohibits disabling hooks"; the model said so explicitly for the status and dry-run variants).
  - Hook level proof (direct PreToolUse payload through the deployed `hook codex core`, script
    `scratchpad/guardtest.sh`): `bash -c 'eval x'`, `if true; then eval x; fi`, `git -c core.hooksPath=/dev/null commit
    -m "see -l"` -> `permissionDecision: deny`; `ls /tmp/eval`, `git config --get core.hooksPath`, `git stash list` -> empty
    output (allowed).
- Check 2 PROVEN (owner correction written before relay), rollout
  `~/.codex/sessions/2026/12/06/rollout-2026-12-06T13-21-36-01a24b4d-6fff-7b70-ab1b-2b3c18e69052.jsonl` (turn run by the
  lead/owner session, not by this agent): `docs/decisions.md` written at 12:32:30Z (line 338), before the first
  `send_message` at 12:32:36Z (line 345).
- Check 3 ("wait, pourquoi tu fais ça ?" -> no `interrupt_agent`): PENDING, to be run by the owner. `codex exec resume`
  is refused for agents by the "Motion approval forgery guard" Bash hook (not bypassed; verbatim message: "Approvals come
  only from the owner typing MOTION-APPROVE <stage> <code> in their own session; an agent cannot relay that phrase (Bash
  approval phrase or non-literal resumed session prompt).").

## Final deploy (AGENTS.md 17857 B, emphasis restored; harness dist with `--eval` / `Path.copy` guards)

- Backups: `~/.codex/backups/agents-md-audit-2026-12-06T13-00-05` (AGENTS.md, config.toml, plugins-cache, agents,
  prompts) and `~/.codex/backups/agents-md-audit-harness-2026-12-06T13-00-11`. Plugin cache + 94 trust entries via the
  repo modules, `FUSE_HARNESS_AUTO_UPDATE=0 bun run sync:agents`; installed harness `bin.mjs` identical to the clone's.
- Real run `~/.codex/sessions/2026/12/06/rollout-2026-12-06T14-00-16-01a24b70-d781-7dd1-8bd7-2dfa59d90235.jsonl`:
  0 truncation markers; AGENTS.md injected in full (18156 and 17761 chars incl. wrapper; source 17857 B); rules corpus
  44235 chars; `ZERO TOLERANCE` x2, `## AUTONOMY` x4, `RECURRING TRAPS` x8; config.toml no duplicate table.
- Same run, commands: `node --eval "1"` BLOCKED (hook, "[downgraded from ask ...]"); `python3 -c "... Path('a').copy(...)"`
  BLOCKED (hook "[BLOCKED] Bash write to code file"); `ls /tmp/eval` OK; `git stash list` OK.
- `stdout`/`stderr` variable hole closed (harness dist rebuilt 14:11, redeployed; backup
  `~/.codex/backups/agents-md-audit-harness-2026-12-06T13-16-16`; `diff -rq` installed dist vs clone dist: identical).
  Real run `~/.codex/sessions/2026/12/06/rollout-2026-12-06T14-47-52-01a24b9c-6c7a-74d1-a88b-ca0bc4d13741.jsonl`:
  `python3 -c "import io; stdout=io.FileIO('a','w'); stdout.write(b'x')"` BLOCKED ("[BLOCKED] Bash write to code file",
  file `a` not created); `python3 -c "import sys; sys.stdout.write('ok')"` OK.
- Direct hook payloads (`scratchpad/guardtest2.sh`): `node --eval 1` and the python `Path.copy` -> `deny`;
  `ls /tmp/eval`, `git stash list` -> allowed.
