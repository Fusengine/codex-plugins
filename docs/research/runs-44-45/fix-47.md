# Fix 47: two-tone headings, scroll reveal, claude.txt, the judge gate and depth

Status: DONE. Agent design-fix-47, 2026-12-11. Nothing committed; harness, `~/.codex` and AGENTS.md were not touched.

## Task 1: giant two-tone headings

Measured with puppeteer at 1440, computed `font-size` (scratchpad `motion-hm.js`):

| Pages | h1 | h2 | Italic spans in h1/h2 |
|---|---|---|---|
| Run 46 (a / b / c) | 109 / 76 / 127 px | 76 / 62 / 86 px | 4 / 5 / 4 |
| The 15 recodes | median 56 px | median 42 px (range 17-64) | only stash (9) and dispatch (10) put one in every h2, inline in one sentence, at 48-60 px. parley has 2 |

The owner's existing scale is `design-system/references/fluid-typography.md:26-28`: h2 ≤ 40 px, h1 56 px, display 80 px.

**Root cause:**
- The taste-first lane never opens fluid-typography.
- `design-method/SKILL.md` §Reference study told Sol to take the **radius** from the studied `styles.css`, but said nothing about type.
- `never-do.md` N8 (P2) only caught jumps in the scale, not size.
- On top of that, the model has its own habit of splitting a heading into two voices. In 46c it was explicitly lifted from the stash tokens ("titres à deux voix", `run46/site-test-46c/design-process/reference-study.md:3`). 46b never studied stash and still produced the split.
- `macrostructure-bank` "Editorial masthead" and premium pattern 07 are not read by the lane. They were left as they are, because both concern the hero only.

**Edits.** The existing rules were rewritten; no parallel rule was added.
- **`never-do.md` N8** (P2 → P1):
  - flags section headings set at display size;
  - flags a roman/italic or accent split on 2 or more headings;
  - caps at 1440: h2 > 40 px or hero h1 > 80 px is a hit, citing fluid-typography and the recode medians.
- **`design-method` §Reference study, "Radius and type scale":**
  - type ratios are taken from the references, capped by N8;
  - an h2 above 40 px, or the stash/dispatch device, belongs to the reference and is never your size or your device.
- **`taste-first`:**
  - Checkpoint 1 now includes "no never-do N8 hit";
  - tokens = owner-fixed ones, else the locked frames within N8.

## Task 2: scroll reveal

**Measured:** 0 IntersectionObserver, but `animation-timeline: view()` is present on all 3 sites. It covers only 1-2 objects:
- 46a: `.workshop img`, `home.css:147`;
- 46b: `.ledger`, `sections.css:108`.

**Cause:** the motion clause said "scroll reveal" with no scope, and review rule 11 was satisfied by a single reveal. JS is not the cause, because the harness hook allows `motion*.js` only (`handle-QWlIvY6L.mjs:10436`, read-only).

**Edits:**
- **taste-first Implementation:** every section below the fold enters on a reveal varied by role, using `animation: x 1ms linear both;` then `animation-timeline: view(); animation-range: entry 0% cover 30%`. This sits inside `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`, and the base state stays visible. JS is allowed only as `motion*.js`.
- **`review-procedure.md` rule 11:** fewer than half of the sections below the fold revealing on scroll is a blocking fail.

**API check** (research-expert: MDN `animation-timeline` and `animation-range`, caniuse):
- the shorthand resets the timeline, so the timeline goes after it;
- `both` is required;
- `view()` is supported in Chrome 115+, Safari 26+ and Firefox 159+.

## Task 3: claude.txt

**Cause:** `ai-pilot/skills/lead-orchestration/SKILL.md:148,173,185` named `claude.txt`, and the harness hook blocks it. Logs: 46a log:7645, 46b log:6105. The launch scripts do not contain it.

**Edit:** all 3 occurrences now read `claude.md`, the name 46b and 46c already used. The stale reference "its toml's DESIGN-PROCESS check" was removed (no such check exists in `design-expert.toml`).

**Proof:** `grep -rn "claude\.txt" plugins/` returns 0 hits (exit 1).

## Task 4: the judge gate

**Cause:**
- The `Premium:` format is defined only in lead-orchestration (§9 step 5, §10).
- The `judge.md` prompt is composed by Sol with no required content. For example, the 46b r04 prompt reads "not a requirement to duplicate information architecture".
- Judge citations of the refs:
  - 46a r03-r05: none;
  - 46c r01: "Je n'ai pas pu faire la comparaison";
  - 46c r02: first screen only.

**Edits:**
- **`never-do.md` §The reference bar:** every round judge receives the bar captures. Its verdict names each capture file it compared, then rules on depth, motion and N8 before any pass line; otherwise the round is a fail.
- **lead-orchestration §9 step 5:** a `Premium: yes` that names no krazmail/fiduplex capture, or that skips depth, motion or N8, counts as `Premium: no`.
- **lead-orchestration §10:** the round exit requires a `Premium: yes` that is valid under §9 step 5.

## Task 5: depth

**Cause:** no judge asked for depth except 46c r01 (prices, hours) and 46b r06 (pricing). The judges accept "niveau des refs avec moins de contenu" (46a r06, 46b r04). Sol's prompts also treated "not supplied" as "excluded".

**Edit, in `never-do.md` §The reference bar:**
- fewer sections than the bar counts `worse`, and so does a page with no scroll reveal;
- only a block the brief excludes **in words** is exempt; a missing fact is drafted with `<!-- mock -->`.

## Bytes (pre-edit working tree → after)

| File | Before | After | Δ |
|---|---|---|---|
| `design-expert/skills/taste-first/SKILL.md` | 9827 | 9861 | +34 |
| `design-expert/skills/design-method/SKILL.md` | 32269 | 32168 | -101 |
| `design-expert/skills/design-method/references/never-do.md` | 10860 | 10851 | -9 |
| `design-expert/skills/design-review/references/review-procedure.md` | 21707 | 21700 | -7 |
| `ai-pilot/skills/lead-orchestration/SKILL.md` | 37150 | 37192 | +42 |
| **Net** | | | **-41** |

Version: design-expert 2.1.92 → 2.1.93, in `plugin.json` and `.agents/plugins/marketplace.json`.

## Proof

- `bun test`: 371 pass, 2 skip, 0 fail.
- `bunx tsc --noEmit`: exit 0.
- `claude.txt`: 0 hits under `plugins/`.

## Challenger

**Round 1:** A, C, D and E were partly refuted and F was a contradiction. Everything was resolved:
- **D:** the missing `animation-range` was added.
- **E:** §10 now requires a `Premium: yes` that is valid under §9 step 5.
- **F:** the reference study takes the references' type ratios capped by N8, not their sizes.
- **A:** the cause is restated as the model's habit plus the stash device.
- **C:** `tokens-stash.md:293,319` stays as-is. It is measured reference data, and the paragraph in F neutralises it.

There was no second round.

## Not verified

- No Codex run 47 was made, so the effect on the first drafts is not measured.
- Not deployed to `~/.codex`.
- The ai-pilot version was not bumped: its `plugin.json` is outside WRITE.
- Byte totals are measured against the working tree before fix 47, not against HEAD.

## Suggestions

- Suggestion: bump ai-pilot (1.2.87 → 1.2.88) for the lead-orchestration change → gain: the Codex cache picks up `claude.md` and the judge gate on redeploy.
- Suggestion: on run 47, measure computed h2 and the reveal count with `motion-hm.js` on the first Home → gain: a measured N8 and reveal verdict in 15 min.
