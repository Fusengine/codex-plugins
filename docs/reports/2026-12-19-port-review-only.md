# Port of claude-plugins 1.40.21: the review-only plugins

Compared range in claude-plugins: `8784799b` (last ported base) to `cc4420c5` (1.40.21).
Scope: ai-pilot, codex-rules, commit-pro, changelog-watcher, cartographer, lessons, core-guards, and a read-only review of design-expert.

Rule of the port: the Codex text stays. Only missing independent pieces and factual corrections were added. Everything else is listed here for the owner to decide.

## What to decide first

| # | Decision | Recommendation |
|---|---|---|
| 1 | design-expert: wrong code and outdated Android facts (section "design-expert") | Apply. These are factual and do not touch the round loop |
| 2 | Remaining "sniper after every change" lines in ai-pilot (theme N) | Apply. They contradict the Codex rule "sniper once per mandate" (`02-apex-workflow`) |
| 3 | A risky 1-3 line change (auth, permissions, secrets, payments, data deletion, public contract) takes full APEX, not `apex-quick` | Apply in `02-apex-workflow` and `commands/apex-quick.md` |
| 4 | Challenger: one pass per delivery instead of one per gate (theme C) | Keep Codex. It is tuned and locked by tests; change it only if runs cost too much |
| 5 | changelog-watcher `api-surface.md` still records version 2.1.142, which is not a Codex version | Rewrite it from the Codex docs in a separate task |
| 6 | `AGENTS.md` and its template (last section) | Nothing to change, unless decision 3 is accepted: then one word |

## Themes

Codes used in the per-file table.

| Code | Claude change | Codex line it meets | Applied | Reason | Recommendation |
|---|---|---|---|---|---|
| S | Capitals removed ("MUST" to "must", "NEVER" to "never") | Same sentences in capitals | No | Wording only, no fact | Skip |
| C | One challenger pass per delivery, at the end, on acceptance checks written before launch; findings sorted "must fix" or "report only" | `02-apex-workflow` "Gate order": challenger after eLicit, after Verify, and before done | No | Changes the gates | Keep Codex; the "must fix / report only" sorting could be taken alone |
| N | sniper once, when all edits are finished | `02-apex-workflow`: "sniper once per mandate". A few skill lines still say "After ANY code modification" or "Sniper after each file" | No | Changes workflow wording | Apply in `04-validation.md` (general, nextjs, react, laravel), `design/08-sniper-check.md`, `modularize/SKILL.md` |
| T | Step 07 (failing test) moved before 03 (execution); previous/next links changed | `03-execution.md` "Tests First" already asks for it | No | Same practice, other file order | Skip |
| A | Analyze lists three agents, domain expert included | `AGENTS.md` ROUTING and `lead-orchestration` step 3 already do | No | Already covered; some stack files name two | Optional, low value |
| J | Decisions journal as a JSON index in `docs/decisions/`, with a tool (9 scripts) | `docs/decisions.md`, owner decision | No | Owner decision | Keep `docs/decisions.md` |
| K | `task.json` is read-only, maintained by the harness | Codex phases update `.codex/apex/task.json` with `jq` | No | Other mechanism | Skip |
| P | PRD procedure (`prd-workflow.md`, PRD lines in briefs) | `references/prd-mode.md`: lead runs `prd init` | No | Already covered, with Codex-specific rules | Skip |
| R | brainstorming writes no file in a read-only mandate | Codex brainstorming saves its document | No | Changes an agent's conduct | Apply; it matches `AGENTS.md` COORDINATOR PATH 3 |
| D | brainstorming states assumptions instead of asking questions | Codex brainstorming: own owner-tuned wording | No | Conduct | Keep Codex |
| V | Research order: fuse-browser, then Context7, then Exa | `06-tooling-rules` already gives this order; some skills still start with Context7 | No | Workflow wording | Apply in `research/SKILL.md` for consistency |
| G | Treg offered to the research agents | `connect-tool` and rule 08 now name Treg | No | Codex agents declare no tool list | Optional |
| L | Lead conduct: scripts and connection lines in briefs, acceptance checks written before launch, escalation wording | `lead-orchestration` steps 6 to 11 | Partly | Only additive lines: scripts, service, verification, residue, cleaner | Enough for now |
| M | Claude Code specifics: agent frontmatter, model names, tool names, hooks | Codex TOML format and tier table | No | Does not apply to Codex | Skip |
| X | cleaner, residue, reusable scripts, connection tools | None | Yes | Missing pieces | Done |
| B | Protected branches without exception; a failed check stops the merge | commit-pro allowed three exceptions and ignored non-required checks | Yes | Codex contradicted its own rule 06 | Done |

Notes on files tagged "see notes":

- `commands/apex-quick.md`: the risky-change rule, decision 3 above.
- `commands/apex.md`, `commands/epct.md`: plan built on the Analyze findings, and a "Phase 3.7 VERIFY" section. Not applied, workflow wording. Codex covers Verify in `apex-methodology`.
- `06-fix-issue.md`, `04-validation.md`, `08-check-test.md`: attempt cap instead of "repeat until zero errors". Not applied. The cap exists in the sniper agent and rule 08. Recommended.
- `09-create-pr.md`: line thresholds replaced by "one purpose per PR". Codex already turned them into a guideline that never blocks.
- `agent-creator/references/templates/hook-scripts.md`: applied in the Codex files `hook-scripts-reference.md` and `hook-scripts-reference-2.md`.
- `agents/websearch.md`: priority numbers only.
- `skill-creator` agent: one scope sentence for the project skill; Codex has its own.

## Added pieces (ai-pilot)

| Piece | Adaptation to Codex |
|---|---|
| skill `connect-tool` (9 files) | `codex mcp list`; keys in `~/.codex/.env`, which Codex loads at startup; one approval request when the sandbox blocks the network |
| agent `cleaner` (`agents/cleaner.toml`, `gpt-6.1-terra` / medium) | `workspace-write`, because it must run `mv`; reports to `/root`; leaves worktrees managed by Codex and detached ones; never retries a refused command |
| Wiring | commit agent: `cleanup:` line. `lead-orchestration` step 11: one paragraph, only after the merge of a commit cycle. Rules 03, 06, 08: pointers |

Not ported among the 19 new files: the 9 decisions scripts (theme J) and `prd-workflow.md` (theme P).

## Factual corrections applied (ai-pilot)

| Subject | Files | Correction |
|---|---|---|
| Branch names | `00-init-branch.md` (general and 5 stacks), `branching-strategy.md`, `quick-start-flows.md`, `design/09`, `react/09`, `laravel/09`, `swift/06` | `<type>/<scope>` with the types of rule 06; no `feature/`, `hotfix/`, `bugfix/`, `design/`, `ui/`, `api/`, `migration/`, no issue id |
| sniper phases | `04-validation.md` (general, nextjs, react), `design/08`, `phases-explained.md`, `sniper-check` | 7 phases, with the jscpd scan, as in `sniper.toml` |
| Server data in React | `react/03`, `04`, `06`, `07`, `08`, `09`, `nextjs/04` | TanStack Query in `queries/`, as rule 07 forbids `useEffect` for fetching. The test template now has the `QueryClientProvider` it needs |
| Prisma | `nextjs/03`, `05`, `07`, `commands/prisma-optimize.md` | `modules/cores/db/prisma`, generated client path, Query Insights instead of Prisma Optimize |
| Interface locations | `apex-methodology/SKILL.md`, `02`, `03`, `laravel/03.5`, `laravel/05`, agent-creator hook templates | Module folder or shared folder, as in rule 04 |
| Size caps against `AGENTS.md` | `nextjs/09`, `react/09`, `swift/04` | Line thresholds removed; SwiftLint `file_length` left to the hook |
| Others | `architecture-patterns.md`, `web-performance/front.md`, `modularize` references, `skill-creator` | Typed Zustand store, Vite 8 option, module trees, agent count |
| Tier tables | agent-creator `SKILL.md`, `frontmatter.md` | 46 agents, `cleaner` and `motion-critic` listed |

## ai-pilot, file by file

"In Codex now" counts the Claude hunks whose text is in the Codex file after this port. "Not applied" hunks carry the theme codes above.

<!-- ai-pilot -->
| File | Claude +/- | Hunks: style only | Hunks: in Codex now | Hunks: not applied | Themes of the unapplied | Edited by this port |
|---|---|---|---|---|---|---|
| `README.md` (no Codex file) | +1/-0 | 0 | 0 | 1 | X | no |
| `agents/brainstorming.md` | +13/-13 | 5 | 0 | 8 | V, G, M, R, L, J, D, X | no |
| `agents/challenger.md` | +48/-42 | 1 | 1 | 20 | C, D, L, M, V | no |
| `agents/commit.md` | +20/-19 | 6 | 3 | 7 | B, L, X, D | yes |
| `agents/explore-codebase.md` | +7/-7 | 5 | 0 | 0 | S | no |
| `agents/research-expert.md` | +16/-15 | 6 | 0 | 6 | V, G, M, X | no |
| `agents/skill-creator.md` | +6/-4 | 3 | 0 | 2 | L, M, see notes | no |
| `agents/sniper-faster.md` | +12/-12 | 10 | 0 | 0 | S | no |
| `agents/sniper.md` | +20/-20 | 8 | 0 | 4 | N, M, V | no |
| `agents/websearch.md` | +19/-15 | 6 | 0 | 9 | V, G, M, see notes, X | no |
| `commands/apex-quick.md` | +8/-8 | 2 | 0 | 6 | D, see notes | no |
| `commands/apex.md` | +36/-28 | 3 | 0 | 14 | D, A, see notes, T, C | no |
| `commands/cleanup-context.md` | +3/-3 | 3 | 0 | 0 | S | no |
| `commands/epct.md` | +9/-9 | 0 | 0 | 4 | A, see notes, T | no |
| `commands/prisma-optimize.md` | +19/-15 | 1 | 10 | 0 | S | yes |
| `commands/update-harness.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/agent-creator/SKILL.md` | +8/-8 | 6 | 0 | 2 | M | yes |
| `skills/agent-creator/references/architecture.md` | +3/-3 | 3 | 0 | 0 | S | no |
| `skills/agent-creator/references/frontmatter.md` | +3/-3 | 0 | 0 | 3 | M | yes |
| `skills/agent-creator/references/hooks.md` | +2/-2 | 2 | 0 | 0 | S | no |
| `skills/agent-creator/references/registration.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/agent-creator/references/required-sections.md` | +16/-16 | 9 | 0 | 6 | M, A, see notes | no |
| `skills/agent-creator/references/templates/agent-template.md` | +16/-18 | 6 | 0 | 9 | M, A, see notes, L | no |
| `skills/agent-creator/references/templates/hook-scripts.md` | +6/-6 | 0 | 0 | 4 | see notes | no |
| `skills/apex-methodology/SKILL.md` | +29/-29 | 6 | 2 | 18 | N, C, D, M, L, K, J, T, A, see notes | yes |
| `skills/apex-methodology/references/00-init-branch.md` | +13/-13 | 1 | 5 | 1 | K, J, L, M | yes |
| `skills/apex-methodology/references/01-analyze-code.md` | +8/-4 | 2 | 0 | 4 | A, K, J, L, M | no |
| `skills/apex-methodology/references/02-features-plan.md` | +24/-30 | 4 | 2 | 9 | T, see notes, K, J, L, M | yes |
| `skills/apex-methodology/references/03-execution.md` | +14/-19 | 4 | 1 | 4 | T, K, J, L, M | yes |
| `skills/apex-methodology/references/03.5-elicit.md` | +6/-16 | 0 | 0 | 6 | C, B, L, K, J, M, see notes | no |
| `skills/apex-methodology/references/04-validation.md` | +23/-18 | 0 | 5 | 9 | C, M, T, B, L, N, see notes, V, K, J | yes |
| `skills/apex-methodology/references/05-review.md` | +3/-3 | 0 | 0 | 2 | K, J, L, M, T | no |
| `skills/apex-methodology/references/06-fix-issue.md` | +17/-21 | 1 | 0 | 10 | T, N, see notes, D, K, J, L, M | no |
| `skills/apex-methodology/references/07-add-test.md` | +10/-10 | 3 | 0 | 5 | T, see notes, K, J, L, M | no |
| `skills/apex-methodology/references/08-check-test.md` | +6/-4 | 0 | 0 | 4 | T, see notes, K, J, L, M | no |
| `skills/apex-methodology/references/09-create-pr.md` | +7/-17 | 0 | 1 | 4 | see notes, K, J, L, M, T | no |
| `skills/apex-methodology/references/branching-strategy.md` | +5/-6 | 0 | 1 | 0 | S | yes |
| `skills/apex-methodology/references/design/00-init-branch.md` | +9/-10 | 0 | 7 | 0 | S | yes |
| `skills/apex-methodology/references/design/01-analyze-design.md` | +10/-5 | 3 | 1 | 3 | A | no |
| `skills/apex-methodology/references/design/02-search-inspiration.md` | +3/-3 | 3 | 0 | 0 | S | no |
| `skills/apex-methodology/references/design/03-plan-component.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/apex-methodology/references/design/04-code-component.md` | +2/-2 | 2 | 0 | 0 | S | no |
| `skills/apex-methodology/references/design/05-add-motion.md` | +2/-2 | 2 | 0 | 0 | S | no |
| `skills/apex-methodology/references/design/07-review-design.md` | +3/-3 | 2 | 0 | 0 | S | no |
| `skills/apex-methodology/references/design/08-sniper-check.md` | +15/-9 | 2 | 5 | 2 | N, M | yes |
| `skills/apex-methodology/references/design/09-create-pr.md` | +5/-5 | 0 | 2 | 0 | S | yes |
| `skills/apex-methodology/references/flow-diagram.md` | +4/-4 | 1 | 0 | 2 | D, A | no |
| `skills/apex-methodology/references/init-tracking.md` | +2/-2 | 1 | 0 | 1 | J, M | no |
| `skills/apex-methodology/references/laravel/00-init-branch.md` | +7/-9 | 1 | 3 | 1 | K, J, L, M | yes |
| `skills/apex-methodology/references/laravel/01-analyze-code.md` | +9/-5 | 3 | 0 | 4 | A, K, J, L, M | no |
| `skills/apex-methodology/references/laravel/02-features-plan.md` | +15/-15 | 0 | 0 | 10 | T, see notes, K, J, L, M | no |
| `skills/apex-methodology/references/laravel/03-execution.md` | +17/-16 | 0 | 0 | 5 | T, see notes, K, J, L, M | no |
| `skills/apex-methodology/references/laravel/03.5-elicit.md` | +2/-2 | 0 | 1 | 1 | K, J, L, M | yes |
| `skills/apex-methodology/references/laravel/04-validation.md` | +8/-8 | 0 | 0 | 6 | C, M, N, V, K, J, L, T | no |
| `skills/apex-methodology/references/laravel/05-review.md` | +5/-5 | 2 | 1 | 2 | K, J, L, M, T | yes |
| `skills/apex-methodology/references/laravel/06-fix-issue.md` | +4/-4 | 1 | 0 | 3 | T, K, J, L, M | no |
| `skills/apex-methodology/references/laravel/07-add-test.md` | +5/-5 | 0 | 0 | 4 | T, K, J, L, M | no |
| `skills/apex-methodology/references/laravel/08-check-test.md` | +2/-2 | 0 | 0 | 2 | T, K, J, L, M | no |
| `skills/apex-methodology/references/laravel/09-create-pr.md` | +2/-2 | 0 | 1 | 1 | K, J, L, M | yes |
| `skills/apex-methodology/references/nextjs/00-init-branch.md` | +9/-10 | 2 | 3 | 1 | K, J, L, M | yes |
| `skills/apex-methodology/references/nextjs/01-analyze-code.md` | +9/-5 | 3 | 0 | 4 | A, K, J, L, M | no |
| `skills/apex-methodology/references/nextjs/02-features-plan.md` | +14/-14 | 1 | 0 | 10 | T, see notes, K, J, L, M | no |
| `skills/apex-methodology/references/nextjs/03-execution.md` | +6/-6 | 2 | 1 | 3 | T, K, J, L, M | yes |
| `skills/apex-methodology/references/nextjs/03.5-elicit.md` | +1/-1 | 0 | 0 | 1 | K, J, L, M | no |
| `skills/apex-methodology/references/nextjs/04-validation.md` | +26/-17 | 0 | 8 | 5 | C, M, N, V, K, J, L | yes |
| `skills/apex-methodology/references/nextjs/05-review.md` | +7/-7 | 2 | 1 | 2 | K, J, L, M, T | yes |
| `skills/apex-methodology/references/nextjs/06-fix-issue.md` | +4/-4 | 1 | 0 | 3 | T, K, J, L, M | no |
| `skills/apex-methodology/references/nextjs/07-add-test.md` | +7/-7 | 0 | 2 | 4 | T, K, J, L, M | yes |
| `skills/apex-methodology/references/nextjs/08-check-test.md` | +2/-2 | 0 | 0 | 2 | T, K, J, L, M | no |
| `skills/apex-methodology/references/nextjs/09-create-pr.md` | +6/-15 | 0 | 1 | 5 | see notes, K, J, L, M, T, A | yes |
| `skills/apex-methodology/references/phases-explained.md` | +23/-13 | 7 | 1 | 5 | see notes, A, T, C | yes |
| `skills/apex-methodology/references/quick-start-flows.md` | +17/-14 | 2 | 0 | 3 | A, D, T, L | yes |
| `skills/apex-methodology/references/react/00-init-branch.md` | +9/-10 | 1 | 4 | 1 | K, J, L, M | yes |
| `skills/apex-methodology/references/react/01-analyze-code.md` | +8/-4 | 2 | 0 | 4 | A, K, J, L, M | no |
| `skills/apex-methodology/references/react/02-features-plan.md` | +22/-22 | 4 | 1 | 10 | T, M, see notes, K, J, L | no |
| `skills/apex-methodology/references/react/03-execution.md` | +23/-25 | 2 | 6 | 4 | T, M, K, J, L | yes |
| `skills/apex-methodology/references/react/03.5-elicit.md` | +1/-1 | 0 | 0 | 1 | K, J, L, M | no |
| `skills/apex-methodology/references/react/04-validation.md` | +21/-17 | 0 | 8 | 6 | C, M, N, V, K, J, L, T | yes |
| `skills/apex-methodology/references/react/05-review.md` | +3/-3 | 0 | 0 | 2 | K, J, L, M, T | no |
| `skills/apex-methodology/references/react/06-fix-issue.md` | +16/-9 | 1 | 6 | 3 | T, N, K, J, L, M | yes |
| `skills/apex-methodology/references/react/07-add-test.md` | +5/-5 | 0 | 0 | 4 | T, K, J, L, M | yes |
| `skills/apex-methodology/references/react/08-check-test.md` | +2/-2 | 0 | 0 | 2 | T, K, J, L, M | yes |
| `skills/apex-methodology/references/react/09-create-pr.md` | +7/-16 | 0 | 2 | 5 | M, K, J, L, T, A | yes |
| `skills/apex-methodology/references/swift/00-init-branch.md` | +7/-8 | 0 | 3 | 1 | K, J, L, M | yes |
| `skills/apex-methodology/references/swift/01-analyze-code.md` | +16/-1 | 0 | 0 | 2 | A, K, J, L, M | no |
| `skills/apex-methodology/references/swift/02-features-plan.md` | +8/-8 | 0 | 0 | 4 | T, K, J, L, M | no |
| `skills/apex-methodology/references/swift/03-execution.md` | +2/-2 | 0 | 0 | 2 | T, K, J, L, M | no |
| `skills/apex-methodology/references/swift/03.5-elicit.md` | +1/-1 | 0 | 0 | 1 | K, J, L, M | no |
| `skills/apex-methodology/references/swift/04-validation.md` | +8/-10 | 0 | 2 | 4 | C, M, V, K, J, L | yes |
| `skills/apex-methodology/references/swift/05-review.md` | +2/-2 | 0 | 0 | 2 | K, J, L, M, T | no |
| `skills/apex-methodology/references/swift/06-fix-issue.md` | +4/-4 | 1 | 1 | 2 | T, K, J, L, M | yes |
| `skills/apex-methodology/references/swift/07-add-test.md` | +6/-4 | 0 | 0 | 4 | T, K, J, L, M | no |
| `skills/apex-methodology/references/swift/08-check-test.md` | +2/-2 | 0 | 0 | 2 | T, K, J, L, M | no |
| `skills/apex-methodology/references/swift/09-create-pr.md` | +1/-1 | 0 | 0 | 1 | K, J, L, M | no |
| `skills/apex-methodology/references/validation-requirements.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/brainstorming/SKILL.md` | +14/-14 | 4 | 1 | 9 | R, D, L, J, C | no |
| `skills/brainstorming/references/anti-patterns.md` | +8/-8 | 1 | 0 | 7 | D, L, R | no |
| `skills/brainstorming/references/workflow.md` | +8/-8 | 3 | 0 | 3 | J, D, L, R | no |
| `skills/challenge/SKILL.md` | +29/-45 | 0 | 0 | 15 | C, L, M, see notes, V, D, B | no |
| `skills/code-quality/SKILL.md` | +19/-19 | 16 | 0 | 0 | S | no |
| `skills/code-quality/references/architecture-patterns.md` | +7/-1 | 0 | 1 | 0 | S | yes |
| `skills/code-quality/references/duplication-thresholds.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/code-quality/references/examples.md` | +7/-7 | 7 | 0 | 0 | S | no |
| `skills/code-quality/references/file-size-rules.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/elicitation/SKILL.md` | +5/-5 | 0 | 0 | 1 | see notes | no |
| `skills/elicitation/references/artifact-contract.md` | +1/-1 | 0 | 1 | 0 | S | no |
| `skills/elicitation/steps/step-00-init.md` | +6/-6 | 3 | 0 | 0 | S | no |
| `skills/elicitation/steps/step-01-analyze-code.md` | +6/-6 | 3 | 0 | 0 | S | no |
| `skills/elicitation/steps/step-02-select-techniques.md` | +6/-6 | 3 | 0 | 0 | S | no |
| `skills/elicitation/steps/step-03-apply-review.md` | +10/-10 | 4 | 0 | 0 | S | no |
| `skills/elicitation/steps/step-04-self-correct.md` | +6/-6 | 3 | 0 | 0 | S | no |
| `skills/elicitation/steps/step-05-report.md` | +6/-6 | 3 | 0 | 0 | S | no |
| `skills/fuse-browser-usage/SKILL.md` | +7/-7 | 7 | 0 | 0 | S | no |
| `skills/fuse-browser-usage/references/visual-design.md` | +2/-2 | 2 | 0 | 0 | S | no |
| `skills/fuse-browser-usage/references/webapp-testing.md` | +3/-3 | 3 | 0 | 0 | S | no |
| `skills/lead-orchestration/SKILL.md` | +48/-21 | 1 | 1 | 24 | P, L, X, M, J, R, D, A, C, G | yes |
| `skills/lead-orchestration/references/brief-template.md` | +14/-6 | 0 | 3 | 9 | J, P, L, M, C, X | yes |
| `skills/lead-orchestration/references/worked-examples.md` | +3/-3 | 0 | 0 | 3 | C, X, L | no |
| `skills/modularize/SKILL.md` | +7/-7 | 3 | 0 | 4 | see notes, N | no |
| `skills/modularize/references/laravel-fusecore.md` | +10/-8 | 1 | 5 | 0 | S | yes |
| `skills/modularize/references/nextjs-react-modules.md` | +18/-17 | 2 | 9 | 0 | S | yes |
| `skills/react-effects-audit/SKILL.md` | +6/-6 | 3 | 0 | 0 | S | no |
| `skills/react-effects-audit/references/detection-rules.md` | +6/-6 | 6 | 0 | 0 | S | no |
| `skills/research/SKILL.md` | +8/-7 | 0 | 0 | 3 | V, see notes | no |
| `skills/research/references/tool-usage.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/skill-creator/SKILL.md` | +9/-8 | 7 | 0 | 2 | A, M, L | yes |
| `skills/skill-creator/references/adaptation.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/skill-creator/references/architecture.md` | +2/-2 | 2 | 0 | 0 | S | no |
| `skills/skill-creator/references/content-rules.md` | +4/-4 | 4 | 0 | 0 | S | no |
| `skills/skill-creator/references/registration.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/skill-creator/references/templates/SKILL-template.md` | +4/-4 | 3 | 0 | 1 | A, M | yes |
| `skills/skill-creator/references/workflow.md` | +9/-9 | 7 | 0 | 0 | S | no |
| `skills/sniper-check/SKILL.md` | +12/-11 | 2 | 5 | 1 | M | yes |
| `skills/tdd/SKILL.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/tdd/references/anti-patterns.md` | +11/-11 | 5 | 0 | 0 | S | no |
| `skills/tdd/references/red-green-refactor.md` | +10/-10 | 10 | 0 | 0 | S | no |
| `skills/think-in-code/SKILL.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/verification/SKILL.md` | +9/-9 | 4 | 0 | 3 | C, B, L | no |
| `skills/verification/references/checklist.md` | +1/-1 | 1 | 0 | 0 | S | no |
| `skills/web-performance/SKILL.md` | +3/-3 | 3 | 0 | 0 | S | no |
| `skills/web-performance/references/front.md` | +1/-1 | 0 | 1 | 0 | S | yes |
<!-- /ai-pilot -->

## codex-rules, file by file

| File | Claude change | Codex line it meets | Applied | Reason | Recommendation |
|---|---|---|---|---|---|
| `00-critical-rules.md` | One sniper pass, one challenger pass per delivery | Pointer to 02 | No | Gates | Keep Codex |
| `02-apex-workflow.md` | Single challenger pass; a risky trivial change takes full APEX; brainstorming modes | "Gate order"; apex-quick for 1-3 lines | No | Gates and routing | Apply the risky-change sentence only |
| `03-agent-teams.md` | Brief headers with scripts; report refused without Verification and Residue; cleaner exception; helper list without challenger | Rules 11, 14, "Forbidden" | Partly | The helper list and challenger count stay | Done |
| `04-solid-dry-rules.md` | Modular code, separated interfaces, translations in JSON, existing layouts kept, module and shared columns | Table with one column; Swift path contradicted `solid-swift` | Yes | Missing or wrong | Done |
| `06-tooling-rules.md` | Protected branches without exception; cleaner after the merge | "Branch enforcement", "Commit cycle" | Yes | Missing | Done |
| `07-state-management.md` | Server state in `queries/` | `src/hooks/` | Yes | Wrong folder. The 40-line store budget is unchanged | Done |
| `08-subagent-conduct.md` | Verifying Your Work, Residue, Reusable Scripts, Connection tools; challenger only on request | None; "get challenger run once on your own frozen result" | Partly | The challenger sentence stays | Done |
| `templates/CLAUDE.md.template` | See last section | `templates/AGENTS.md.template` | No | Not named by the owner | See last section |

## Other plugins

| Plugin | Claude change | Applied | Reason or recommendation |
|---|---|---|---|
| commit-pro | No exception on protected branches; a failed check stops the merge, required or not; branch check first in the quick commands | Yes | The three exceptions contradicted HARD STOP 1 |
| commit-pro | Base branch synced after every merge, even without a bump commit | No | Changes the release sequence. Recommended: the base stays behind today when there is no tag |
| commit-pro | README install line | No | No README change in this port |
| changelog-watcher | Exa tools `deep_researcher` and `get_code_context` replaced by `web_search_exa` and full-page reads | Yes | Deprecated by Exa |
| changelog-watcher | `changelog-scan`: working path for the harness command | Other fix | The harness `changelog` command reads the Claude Code changelog and writes under `~/.claude`. The skill now reads the `openai/codex` releases and the Codex docs |
| changelog-watcher | `api-surface.md` (+211/-96), breaking-changes, migration guide | No | Claude Code API; see decision 5 |
| cartographer | Working path for the plugin map | Yes | The skill and command now use the path given by the SessionStart context. In the installed cache that map lists only the cartographer plugin itself: a harness limit, to fix there |
| core-guards | Four version ranges in `statusline/package.json` | No | The current caret ranges already accept these versions |
| lessons | Capitals only | No | Skip |

## design-expert (read only, nothing applied)

95 of the 117 changed files (manifest excluded) only lose capitals. The content changes are below. None of them requires changing the 6-round loop, `Premium:`, check 19 or the never-do ledger, except the last row.

| Theme | Files | Claude change | Codex line it meets | Recommendation |
|---|---|---|---|---|
| Wrong motion property | `rules/design-rules.md`, `design-web/references/cards-guide.md` | `shadow:` becomes `boxShadow:` in `whileHover` | Same wrong property (lines 32 and 147) | Apply: the hover shadow does nothing today |
| Invalid CSS | `design-web/references/ui-visual-design.md` | `var(--muted-foreground)/10` becomes `color-mix(...)` | Same line (718) | Apply: the gradient is dropped by the browser |
| TypeScript and React examples | `component-composition-ref.md`, `tokens-endlesstools.md`, `photos-images.md` | Typed element, missing `import Image from 'next/image'` | Same examples | Apply |
| Android | `design-android/SKILL.md` and its 6 references | 45 color roles listed, shape scale from None to Full, FAB sizes, spring motion tokens, window sizes, Android 16 and 17 rules, Compose Material 3 1.5.0 | Text with "Gap" notes that send the agent to the web | Apply: pure reference data. Check the versions again on the day |
| Agent count | `glassmorphism-advanced-ref.md`, `interactive-states-ref.md`, `layered-backgrounds-ref.md`, `component-composition-ref.md`, `component-variants-ref.md` | "spawn 3 agents" becomes 2 | Same sentence | Apply, minor |
| `Task` tool renamed `Agent`, depth 5 | agent, `design-method`, `generate.md` | Claude Code tool names | Codex uses `spawn_agent` | Skip |
| SOLID pointer, Treg | agent | Load the stack's SOLID skill before writing code; Treg for live data | No line | Optional |
| Blind review run once | agent, `design-review/SKILL.md`, `review-procedure.md` | One blind visual review, "must fix" points only | 6 rounds, `Premium:`, check 19, Claude judge | Keep Codex: owner-tuned |

<details>
<summary>design-expert, file by file</summary>

The last column is a text search and can match the same words elsewhere in the file.

<!-- design-expert -->
| File | Claude +/- | Hunks: style only | Hunks: content | Hunks: same text already in Codex |
|---|---|---|---|---|
| `agents/design-expert.md` | +31/-25 | 8 | 11 | 0 |
| `rules/design-rules.md` | +1/-1 | 0 | 1 | 0 |
| `skills/design-android/SKILL.md` | +58/-60 | 1 | 10 | 1 |
| `skills/design-android/references/color-roles.md` | +41/-9 | 0 | 5 | 0 |
| `skills/design-android/references/handoff-compose.md` | +39/-7 | 0 | 7 | 0 |
| `skills/design-android/references/shape-scale.md` | +31/-13 | 0 | 5 | 0 |
| `skills/design-android/references/touch-targets.md` | +6/-2 | 0 | 3 | 0 |
| `skills/design-android/references/type-scale.md` | +41/-19 | 0 | 7 | 0 |
| `skills/design-android/references/window-size-classes.md` | +53/-11 | 0 | 5 | 0 |
| `skills/design-ios/SKILL.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-method/SKILL.md` | +9/-9 | 8 | 1 | 0 |
| `skills/design-method/references/body-sequence-bank.md` | +4/-4 | 4 | 0 | 0 |
| `skills/design-method/references/macrostructure-bank.md` | +4/-4 | 3 | 0 | 0 |
| `skills/design-method/references/moves/audit.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-method/references/moves/bolder.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-method/references/moves/critique.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-method/references/moves/generate.md` | +11/-11 | 6 | 4 | 0 |
| `skills/design-method/references/moves/polish.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-method/references/moves/quieter.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-method/references/moves/redesign.md` | +5/-5 | 5 | 0 | 0 |
| `skills/design-method/references/register/brand.md` | +3/-3 | 3 | 0 | 0 |
| `skills/design-method/references/register/product.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-motion/SKILL.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-motion/references/animation-decision-framework.md` | +3/-3 | 2 | 0 | 0 |
| `skills/design-motion/references/glassmorphism-advanced-ref.md` | +2/-2 | 1 | 1 | 0 |
| `skills/design-motion/references/interactive-states-ref.md` | +3/-3 | 2 | 1 | 0 |
| `skills/design-motion/references/layered-backgrounds-ref.md` | +2/-2 | 1 | 1 | 0 |
| `skills/design-motion/references/motion-patterns.md` | +9/-9 | 8 | 0 | 0 |
| `skills/design-motion/references/motion-performance.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-motion/references/motion-principles.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-motion/references/patterns-buttons.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-motion/references/patterns-cards.md` | +3/-3 | 3 | 0 | 0 |
| `skills/design-motion/references/patterns-microinteractions.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-motion/references/patterns-navigation.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-review/SKILL.md` | +18/-16 | 7 | 5 | 0 |
| `skills/design-review/references/anti-ai-slop-audit.md` | +4/-4 | 3 | 0 | 0 |
| `skills/design-review/references/elicitation-visual.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-review/references/pre-flight-checklist.md` | +11/-11 | 10 | 0 | 0 |
| `skills/design-review/references/review-procedure.md` | +14/-10 | 7 | 3 | 0 |
| `skills/design-review/references/ux-laws.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-review/references/ux-nielsen.md` | +3/-3 | 3 | 0 | 0 |
| `skills/design-review/references/ux-patterns.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-review/references/ux-wcag.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/SKILL.md` | +3/-3 | 3 | 0 | 0 |
| `skills/design-system/references/color-system.md` | +10/-10 | 10 | 0 | 0 |
| `skills/design-system/references/contrast-ratios.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-system/references/forbidden-fonts.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/references/gradients-guide.md` | +11/-11 | 11 | 0 | 0 |
| `skills/design-system/references/identity-brief.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/references/motion-personality.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-system/references/sector-palettes.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/references/spacing-density.md` | +3/-3 | 2 | 0 | 0 |
| `skills/design-system/references/tailwind-config.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/references/tailwind-performance.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/references/tailwind-utilities.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/references/theme-presets.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/references/typography-pairs.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/references/typography.md` | +19/-19 | 19 | 0 | 0 |
| `skills/design-system/references/ui-hierarchy.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-system/references/ui-spacing.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-system/references/ui-trends-2026.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/SKILL.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-web/references/buttons-guide.md` | +15/-15 | 15 | 0 | 0 |
| `skills/design-web/references/cards-guide.md` | +12/-12 | 11 | 1 | 0 |
| `skills/design-web/references/component-composition-ref.md` | +4/-4 | 1 | 3 | 0 |
| `skills/design-web/references/component-variants-ref.md` | +2/-2 | 1 | 1 | 0 |
| `skills/design-web/references/design-inspiration-urls.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/design-inspiration.md` | +18/-18 | 14 | 0 | 0 |
| `skills/design-web/references/design-patterns.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-web/references/forms-guide.md` | +15/-15 | 15 | 0 | 0 |
| `skills/design-web/references/gemini/gemini-design-workflow.md` | +5/-5 | 5 | 0 | 0 |
| `skills/design-web/references/gemini/gemini-tool-signatures.md` | +4/-4 | 1 | 0 | 0 |
| `skills/design-web/references/grids-layout.md` | +12/-12 | 12 | 0 | 0 |
| `skills/design-web/references/icons-guide.md` | +16/-16 | 16 | 0 | 0 |
| `skills/design-web/references/layout-discipline.md` | +4/-4 | 4 | 0 | 0 |
| `skills/design-web/references/layouts/navigation/mobile-nav.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/photos-images.md` | +47/-29 | 28 | 0 | 9 |
| `skills/design-web/references/premium-patterns/01-numbered-services/description.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/premium-patterns/02-alternating-sections/description.md` | +3/-3 | 3 | 0 | 0 |
| `skills/design-web/references/premium-patterns/04-bento-grid/description.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/premium-patterns/05-fullbleed-hero/description.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/premium-patterns/06-gradient-steps/description.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/premium-patterns/07-cta-giant-typography/description.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/premium-patterns/08-radical-alternation/description.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/premium-patterns/09-tabs-image-swap/description.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/premium-patterns/10-accordion-carousel/description.md` | +3/-3 | 3 | 0 | 0 |
| `skills/design-web/references/premium-patterns/PATTERNS.md` | +9/-9 | 7 | 0 | 0 |
| `skills/design-web/references/reference-index.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/refs-design/README.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-web/references/refs-design/cursor-recode/tokens-cursor.md` | +3/-3 | 3 | 0 | 0 |
| `skills/design-web/references/refs-design/dispatch-recode/tokens-dispatch.md` | +4/-4 | 4 | 0 | 0 |
| `skills/design-web/references/refs-design/endlesstools-recode/tokens-endlesstools.md` | +1/-1 | 0 | 1 | 0 |
| `skills/design-web/references/refs-design/fora-recode/tokens-fora.md` | +5/-5 | 4 | 0 | 0 |
| `skills/design-web/references/refs-design/harness-recode/tokens-harness.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-web/references/refs-design/linear-recode/tokens-linear.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-web/references/refs-design/mainframe-recode/tokens-mainframe.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-web/references/refs-design/mosa-recode/design-system.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/refs-design/mosa-recode/tokens-mosa.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/refs-design/parley-recode/tokens-parley.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/refs-design/reve-recode/tokens-reve.md` | +3/-3 | 3 | 0 | 0 |
| `skills/design-web/references/refs-design/stash-recode/tokens-stash.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/refs-design/stripe-recode/design-system.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/refs-design/stripe-recode/tokens-stripe.md` | +5/-5 | 5 | 0 | 0 |
| `skills/design-web/references/refs-design/supercommon-recode/tokens-supercommon.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/refs-design/umbrel-recode/tokens-umbrel.md` | +5/-5 | 5 | 0 | 0 |
| `skills/design-web/references/refs-design/xai-recode/tokens-xai.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/templates/contact-form.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/templates/faq-accordion.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/templates/hero-section.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-web/references/ui-visual-design.md` | +12/-12 | 11 | 1 | 0 |
| `skills/design-webapp/SKILL.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-webapp/references/layouts/pages/auth-login.md` | +2/-2 | 2 | 0 | 0 |
| `skills/design-webapp/references/layouts/pages/auth-register.md` | +1/-1 | 1 | 0 | 0 |
| `skills/design-webapp/references/layouts/pages/error-pages.md` | +2/-2 | 2 | 0 | 0 |
| `skills/ux-copy/SKILL.md` | +1/-1 | 1 | 0 | 0 |
| `skills/ux-copy/references/microcopy-patterns.md` | +1/-1 | 1 | 0 | 0 |
| `skills/ux-copy/references/templates/onboarding-copy.md` | +1/-1 | 1 | 0 | 0 |
<!-- /design-expert -->

</details>

## AGENTS.md and its template: what could change

Not edited, because the owner did not name them.

| Claude template change | Codex today | Recommendation |
|---|---|---|
| Protected branches, no exception | HARD STOP 1 already says "even if a routed skill offers an exception" | Nothing to do |
| Risky 1-3 line change is not trivial | ROUTING "Trivial 1-3 line" | Add "low-risk" if decision 3 is accepted |
| One challenger pass before done | COORDINATOR PATH 10 | Keep |
| Decisions in `docs/decisions/` | `docs/decisions.md` | Keep |
| Cleaner after the merge | Covered by `lead-orchestration` step 11 and rule 06 | Nothing to do |
