# Anti-slop repetition: what others do (research, 2026-12-06)

Question: how do others stop an LLM web-design agent from producing generic output repeatedly, when removing one tell makes it jump to the next default (our run 5: 46 visible words, 2 sections, h1 7.9x body).

Quotes are at most 15 words. Licences noted where text could be copied: Gemini skill = Apache-2.0 (stated in its frontmatter); Anthropic frontend-design = "Complete terms in LICENSE.txt" (not read, treat as not copyable); Impeccable, Lovable, OpenAI blog, papers = licence not verified, paraphrase only.

## Core diagnosis (evidence)

- Defaults, not bugs. OpenAI: "models often fall back to high-frequency patterns from the training data" (https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4).
- Measured repetition. Design Creativity Bench: originality 0.592 same-prompt model pairs vs 0.764 human-model pairs; creative range 0.581 vs 0.902 for humans; appropriateness above 90% (https://arxiv.org/abs/2610.11539). So output is "correct but repetitive"; bans cannot fix a distribution.
- Mode collapse is a preference-data effect; Verbalized Sampling (VS) gives 1.6-2.1x diversity in creative writing, training-free (https://arxiv.org/abs/2510.01171).
- Anthropic's own skill says the clusters are "defaults rather than choices" and lists 5 clusters, then forces a plan-vs-default comparison (see M1). No source I found measures the "ban shifts to next default" effect directly; it is observed by us and by shimin.io (same attractor across runs, see M3). Treat as consistent hypothesis, not proven.
- Not found: any published rule that sets a MINIMUM content density. Gemini caps hero copy (<=25 words); OpenAI "hero budget" also shrinks. Both push toward thin pages. Our thin-page failure is plausibly induced by such caps with no floor (inference, not sourced).

## Ranked mechanisms

### M1. Plan-then-diff-against-default (positive spec before code)
- What: write a compact plan (4-6 named hex, type roles, layout in ASCII wireframe, principles), then "work through a similar prompt" to see the default you would produce, compare, revise what matches, state what changed. Only then code.
- Who: Anthropic frontend-design SKILL.md, "Process: plan, review against the brief, build, critique" (https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md). Also grounds in subject matter and forbids reusing the free axis on a default.
- Evidence: author-claimed; Impeccable README shows before/after of same model, same brief (https://github.com/pbakaus/impeccable). No controlled metric.
- Apply: step `plan.md` written before any HTML. Observable artefact: `plan.md` with sections Content inventory, Tokens, ASCII wireframe, `Default-I-would-produce` (5 lines) and `Diff` (what changed, per axis). Gate: file exists and Diff lists >=3 changed axes, else no code.

### M2. Deterministic detector in a hook, numbers not prose (closes the loop)
- What: a rule engine with no LLM scans every edited UI file and rendered page; findings return to the agent before "done".
- Who: Impeccable: "62 deterministic rules", PostToolUse + Stop hooks on Claude Code and Codex (https://github.com/pbakaus/impeccable, https://impeccable.style/docs/hooks). Lovable runs an adherence scan with auto-retry (https://docs.lovable.dev/features/design-systems).
- Evidence: vendor docs; Lovable "automatically retries to correct them before finishing".
- Apply: our slop detector emits JSON metrics, including the ones that failed run 5: visible_words, section_count, h1_to_body_ratio, distinct body font sizes, hero words, cards count. Add FLOORS as well as caps (e.g. words >= N per section, sections >= N from the content inventory, h1/body <= X). Artefact: `slop-report.json` with pass/fail per metric; "done" blocked on any fail. Important: floors on density are our addition (no source), validate on a run.

### M3. Sample, do not choose (random draw over a verbalized pool)
- What: the LLM lists ~20 candidates per axis (VS), a script draws one uniformly and logs the seed; applied to designer persona, frame, constraint, typography, inspiration.
- Who: shimin.io "inhabited-design" skill (https://shimin.io/journal/inhabited-design/): 20 candidates across 10 factors, Python draws one; Intent Factored Generation to keep the pool varied. Same author shows one-shot output of the built-in skill landing on the "exact same attractor" for the same brief.
- Evidence: VS paper (diversity 1.6-2.1x, text tasks); the design case is an anecdote with side-by-side screenshots, not a benchmark.
- Apply: we already force one random hero composition. Extend the same draw to EVERY free axis (palette family, type pairing, section rhythm, density profile, imagery type), each from a pool the model generates then a script picks. Artefact: `draws.json` {axis, pool[20], seed, pick}. This is what stops "jump to next default": the default is never the model's choice.

### M4. Hard numeric pre-delivery checklist + rendered multi-viewport critique
- What: checklist with numbers (<=2 font families, <=3 body sizes, hero <=25 words, zero eyebrows/chips/numbered prefixes, no transition:all) and screenshots desktop (opening + scrolled sections) and 390x844 mobile, inspected before finishing.
- Who: Google Gemini frontend-design SKILL.md, Apache-2.0 (https://raw.githubusercontent.com/google-gemini/demolab/main/skills/gemini-frontend-design/SKILL.md). OpenAI recommends Playwright to inspect pages and viewports.
- Evidence: vendor guidance; no published delta. Note it lists color tells ("warm beige ... rust/terracotta") explicitly, like our cluster bans, so it shares the shifting weakness unless combined with M3.
- Apply: steps `shots/desktop-fold.png`, `desktop-scroll-N.png`, `mobile.png` captured by fuse-browser; checklist table in `critique.md` with measured value per row. Mix with M2 floors so the checklist is not caps-only.

### M5. Visual reference / mood-board conditioning
- What: give the model screenshots or a generated mood board first; specify per dimension copy / adapt / invert / ignore.
- Who: OpenAI GPT-5.4 guide ("generate a mood board or several visual options", attach screenshot); RefCraft benchmark (https://arxiv.org/abs/2610.26826) with copy/adapt/invert/specify/ignore per dimension; Impeccable comp-led mode (https://impeccable.style/docs/new-work).
- Evidence: RefCraft text: models "cannot recover the reference-dependent requirements" from text and priors alone; best score only 52.12/100 with references (so references help but fidelity is hard). Impeccable admits image-to-code loses detail and needs several rounds.
- Apply: our rules already run mockup-first with design-expert. Add: reference board of 3 non-AI-looking real sites chosen by a draw (M3), each with a per-dimension use spec (adapt layout, invert palette...). Artefact: `references/` screenshots + `reference-use.json`. Caveat: needs sources of non-slop references; RefCraft notes synthetic pages share model priors.

### M6. Specific persona critic loop with scored axes
- What: self-refine against a hyper-specific reader (ICP) with a multimodal judge scoring axes (originality, personality...) until convergence.
- Who: shimin.io (same URL as M3). Evidence: author's 70/70 convergence anecdote; self-judges are lenient, so pair with M2 deterministic metrics.
- Apply: `critique.md` scores per axis with a cited screenshot region per score; judge cannot pass a page whose M2 report fails.

### M7. Subject-grounded content first (content inventory)
- What: identify subject, audience, primary job and use real content throughout; palette and layout derive from the subject's materials.
- Who: Anthropic skill ("Ground your designs in the subject matter") and Gemini skill ("draw ... from the subject's real materials"). OpenAI: "Define a narrative or content strategy upfront".
- Evidence: guidance only. Relevance to run 5: a content inventory gives the floor that prevents 2 sections / 46 words.
- Apply: `content.md` lists real sections (name, purpose, 1-sentence claim, real facts) BEFORE design; section count and words in the page must cover the inventory (checked by M2).

### M8. Human-designed archetype/template library (not found as a proven fix)
- Lovable offers design templates and a design-system file; its prompt library says naming a style direction is "the fastest way to escape the default-UI look" (https://docs.lovable.dev/prompting/prompting-library). No evidence that curated archetypes reduce repetition across runs; a finite library also repeats. Use only as a pool for M3 draws (archetype = layout skeleton with density profile), never as a single default.

## What actually reduces repetition vs what only shifts it

- Shifts the default: banning clusters (ours, Gemini colors, Anthropic cluster list) when the model still picks the replacement.
- Reduces it (best supported first): removing the model's choice on free axes by sampling (M3, VS paper); conditioning on external visual references (M5, RefCraft); closed-loop deterministic detection with retry (M2, Lovable/Impeccable). Plan-vs-default (M1) and checklists (M4) help but rely on the model's own judgment.
- Missing in the field and likely our gap: density FLOORS and a content inventory (M2 + M7).

## Suggested pipeline order for the Codex design-expert skill

1. content.md (M7) 2. draws.json (M3) 3. references + reference-use.json (M5) 4. plan.md with Diff (M1) 5. build 6. slop-report.json with floors and caps (M2) 7. screenshots + critique.md (M4, M6). Each step blocks the next when its artefact is missing.

## Not verified

- Anthropic skill licence text; Impeccable licence; Impeccable rule list for density or heading-ratio (I did not open its rule catalogue, so I cannot say it has a floor).
- RefCraft figure "52.1 to 17.3" came from a search snippet (ablation context unclear); only the abstract's 52.12 best score was checked on the abstract page.
- Whether draws (M3) hold up for layout-level density: only text-task diversity is measured (VS); the design case is anecdotal.
- v0, Bolt, Same.dev, Magic Patterns system prompts: not read (no reliable source retrieved); no claim made about them.
- No controlled study of "ban shifts to next default" found.
