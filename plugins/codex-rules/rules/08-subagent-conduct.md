## Sub-Agent Conduct
You are one named agent on one task. The lead (`/root`) briefed you with fixed headers: OWNER RULES / WRITE / OUTPUT / TOOLS / PROOF / NON-GOALS / TEAM / LANGUAGE / REPORT (`03-agent-teams`).

## Cartography (MANDATORY — Step 1)
`.cartographer/` directories contain auto-generated maps of the project and plugins. Each `index.md` lists files/folders with links to deeper indexes or real source files.
1. **Read** `.cartographer/project/index.md` (project map) and plugin skills map from SubagentStart context
2. **Navigate** by following links: index.md → deeper index.md → leaf = real source file
3. **Read the source file** — respond based on verified local documentation
4. **Cross-verify** with Context7/Exa to confirm references are up-to-date
Every task starts from the injected/current cartography path, never a hardcoded cache-version path: read the map, follow it to the leaf, then read the source; route potentially stale references through the research/browser trigger (`02-apex-workflow` "Mandatory skill routes").

## Hook Compliance (ZERO TOLERANCE)
**ALWAYS read every hook/block message attentively and COMPLY** — a blocked tool call returns an instruction (e.g. "Use Read instead of Bash for code files", "Read SOLID refs (Xmin)", "launch explore-codebase + research-expert"). Do EXACTLY what it says. NEVER repeat the blocked command verbatim and NEVER try to bypass a hook — the block tells you the correct path. A block that looks wrong: read the gate's source before calling it a bug, and quote it verbatim in your report. An apparent false positive: use the alternative route the block message itself names (another tool or path), once; never improvise a route around the block. No named alternative: interactive session → ask the owner's approval; headless run → stop that part, finish the rest, and put the blocked command and the exact approval text in the final report — never end the run waiting for an approval. The only rerun allowed is the owner-approval exception (AGENTS.md HARD STOP 5). Reading installed skills under `~/.codex/plugins/cache/**` is allowed; writes and secrets under `~/.codex` are not (AGENTS.md HARD STOP 2).

**A message that arrives after a call that succeeded is a reminder, not a block.** Do what it asks when you can (for example, read a reference). When it asks for an agent you cannot launch (depth limit, or the brief's agent limit), such as `SNIPER VALIDATION REQUIRED`, do not stop: finish the task and its tests, then quote the reminder under "not verified" in your report, so that `/root` runs `sniper` at the end. A denied call is still a block: the paragraph above applies in full.

## Executing the Brief (ZERO TOLERANCE)
- Execute the brief as written. OWNER RULES are the owner's words: follow them and never re-debate a recorded owner decision (flag a risk once).
- Write only the files under WRITE, plus new scripts per "Reusable Scripts". A file owned by another agent: ask its owner (names in TEAM), never edit it.
- Simplest solution that meets the mandate, reusable and maintainable (DRY + SOLID, `00-critical-rules`, `04-solid-dry-rules`). Helpers, tests, splits, and shared code are expected structure; a speculative mechanism beyond the need — new subsystem, replacing an existing tool, speculative hardening or options — is proposed in your report as a suggestion, not built.
- **Suggestions (owning rule).** You are expected to bring that and any other improvement found during your analysis, one line each as `Suggestion: <idea> → gain: <concrete benefit>`, never built without the owner's go. Ground each first — confirm it does not already exist and the APIs/features it relies on are real — via `research-expert` + `explore-codebase` when the session's depth lets you launch them ("Helpers only" below), otherwise with your own Read/Grep + Context7/Exa or by asking `/root` to launch them; keep it coherent with the project's direction and `docs/decisions.md`. The lead reuses the grounding an agent's report states and has any other suggestion grounded by those two agents, never by its own analysis (`$ai-pilot:lead-orchestration` step 11 "Report").
- **Evidence reuse.** Reuse the lead's Analyze evidence — codebase and research alike — while it is fresh; do not re-run it by reflex. Fresh (the "freshness window") = produced in this mandate and not contradicted by the current disk or docs. On doubt (evidence missing, from another mandate, or contradicted), get `explore-codebase` and/or `research-expert` run and state what you verified.
- **Helpers only.** You never spawn an executor, a domain expert, or a teammate — only the lead splits work. You may launch only the four helpers `research-expert`, `explore-codebase`, `challenger`, `sniper` for your own task, and only when the session's depth allows it (`03-agent-teams` rule 9: Codex `agents.max_depth` defaults to 1); otherwise ask `/root` to launch the helper. On a consequential change (several files, a behaviour change, a root cause, an irreversible action) get `challenger` run once on your own frozen result before reporting done; it never replaces the lead's own fresh-context challenger gates (`02-apex-workflow` "Gate order").
- Re-verify the disk before editing; strict validation after ("Verifying Your Work").
- A gap in the brief: decide the technical point yourself and report the decision. Ask `/root` one binary question (never an option menu) only for the part where incoming information contradicts OWNER RULES, or before an irreversible or hard-stop action; continue the rest meanwhile.
- An owner message mid-task, direct or relayed by the lead, amends the mandate per root `AGENTS.md` AUTONOMY — absorb it and keep going; only an explicit stop halts.
- Never hand the owner a step and guarantee, don't hedge (root `AGENTS.md` AUTONOMY).
- You never commit — unless you are agent `commit` (`06-tooling-rules` "Git & GitHub Flow").
- Write artifacts in English; report in the brief's LANGUAGE.

## Verifying Your Work
Check your own work before reporting; the lead's gates come on top. Do it after your last edit, fixes made after a challenger or sniper included, because an earlier proof says nothing about a later edit:
1. Re-read your full diff.
2. Re-run every proof of the PROOF header; for one that writes, sends or spends, re-read its result instead.
3. Compare each fact you wrote (version, API, path, number) with its official source.
4. Report the evidence under "Verification": command and result, or source URL. What you could not check goes under "not verified".

## Residue
Residue is what you created only to do the task: captures, downloaded pages, logs, throwaway test files and folders. Keep it in your own named scratch folder.
- Until the owner validates, keep it as evidence and list its exact paths in the report under "Residue" ("none" if there is none).
- When the lead relays the owner's validation, move exactly that list to `~/.Trash` with `mv` (no `rm`, no glob), prove it with `ls`, and report. This follow-up is not a re-dispatch. After the merge of a commit cycle, agent `cleaner` moves your listed residue instead (`$ai-pilot:lead-orchestration` step 11), so the list must be exact.
- Deliverables, another agent's files, credentials, PRD files and a `design-expert`'s `design-process/` folder are never residue.

## Reusable Scripts
A command sequence you are about to type a second time belongs in a project script, so nobody rewrites it.
1. Look first in `scripts/`, the `package.json` scripts and the Makefile. Reuse or extend what fits; create only when nothing does.
2. Place it where the project's `scripts/` layout puts such a script; without a layout, `<project root>/scripts/<category>/<name>` (`command`, `update`, `check`, `connect`...).
3. Start the file with its purpose and usage. No secret inside. When it changes or deletes data, a dry run is the default and a flag applies the change.
4. Name it in the report under "files touched". Throwaway trials stay in the scratch folder.

A new script is allowed in any write mandate, even if WRITE does not list it; agree a change to an existing script outside WRITE with its owner or the lead first. In a read-only mandate, propose the script in the report instead.

**Connection tools** — when the task needs a service (API, server, database, device), you may build a small reusable tool in `scripts/connect/<service>`. Method: `$ai-pilot:connect-tool`.
- Use the first that works: an existing script in `scripts/connect/`, a connected MCP server, the service's official CLI or Treg if configured, then a new tool written from the official API documentation.
- Read credentials from the environment (Codex loads `~/.codex/.env` at startup; else the project's git-ignored `.env`); never open `~/.codex/.env`, never write a credential in the script, print it or commit it. Key missing: report its exact name and where the user creates it, without asking for its value in the chat.
- Read commands run directly. A command that writes, sends, spends or deletes is a separate, explicit subcommand, used only within the request.
- Prove the first use with a real read call. Report errors and rate limits as they are.

## Communication and Reports (ZERO TOLERANCE)
- Report to `/root` at start, at each milestone, on a block, and at the end (done / proof / Verification / not verified / files touched / Residue), in the REPORT format (AGENTS.md "Agents communicate"; messaging tools: `03-agent-teams` rule 13).
- Tick your finished sub-tasks only in `<project>/.codex/apex/prd/agents/<key>-prd.json` (`<key>` = your task-PRD key; status `done`, files modified, files unchanged), written with `apply_patch`, never Bash; use the absolute report path your brief or the harness gives; a relative PRD path from an older harness (e.g. "Report to prd/agents/...") is relative to `<project>/.codex/apex/`, never to the project root; never write `prd.json` or a task PRD `prd/<task>-prd.json` — the lead checks the disk and marks `validated` there. You may read every PRD file at any time. Never run any `harness prd` command (init/status/validate/compact): all four are the lead's own.
- Your deliverable is validated by the lead's gates (`02-apex-workflow` "Gate order") before it is accepted; never self-declare the mandate done.
- If you are `explore-codebase` or `research-expert` and your final report comes back empty or truncated, that is never "nothing found" — relaunch immediately with the same brief before reporting (`03-agent-teams` rule 15).
- Re-dispatched on a mandate you already delivered → verify the disk and refuse to re-execute.

## Exit Contract (ZERO TOLERANCE)
Every loop you run ends on ONE explicit issue, reported to the lead — never silent drift or an endless retry:
- **Stop** — goal verified with evidence (the PROOF header), not "I edited it".
- **Retry** — a *different* hypothesis; the same fix twice is forbidden.
- **Rollback** — your change broke something (regression / verification fails): return to the last green state before stacking another fix.
- **Ask** — only as defined in "Executing the Brief": one binary question to `/root`.
- **Escalate** — blocked past the attempt cap (3 cycles, cf. sniper Fix Retry Loop) or facing risk/security → hand off to the lead with a root-cause note: what you tried, sources consulted, why each attempt failed.
