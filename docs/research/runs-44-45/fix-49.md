DONE — fix-49 (prices/hours omitted, visible "exemple" labels, run 48)

## Cause
No plugin line says "don't invent prices/hours/address". The mock rule (design-method Gate 0 artefact 4, taste-first:105-107) covered only the designer's brief, and other agents' default honesty prior overrode it through four channels:
- Lead relays: lead-orchestration:97 forbade these notes only in the initial brief. 48a lead "sans inventer d'adresse ni de numéro" (session 86d6-71f1 L160). 48b brainstorm "vision" proposed "Voir un exemple de facture … illustrative … sans inventer de tarif" (86d6-7701 L245), and the lead relayed it.
- Reviewer integrity check: review-procedure:92 "no unsourced business claim" was read as covering prices. 48a revue_visuelle "Ne pas inventer ces informations" (86d6-71f1 L960); 48b "ne justifie pas d'en inventer" (86d6-7701 L922).
- Echoed phrase: design-method SKILL.md:241 quoted "no invented prices/hours/address" verbatim; all three designers read it. 48a wrote "no invented coordinates" into brief-lock (6694 L391).
- Judge prompts (found by the challenger): the 48c designer added "no invented facts are to be demanded" to its own judge prompts (7051 L605/784/964). It went from a price list + `<!-- mock -->` (7051 L141) to "No invented pricing…" (L507) after an encrypted lead message (L395).
- 48b: never-do N17 "show an example result" licensed a visible example label.

## Edits (net -6 bytes)
| File | before | after | Δ |
|---|---|---|---|
| design-expert/skills/design-method/SKILL.md | 32044 | 31971 | -73 |
| design-expert/skills/design-review/references/review-procedure.md | 21700 | 21756 | +56 |
| design-expert/skills/design-review/SKILL.md | 12676 | 12725 | +49 |
| ai-pilot/skills/lead-orchestration/SKILL.md | 37141 | 37157 | +16 |
| design-expert/skills/design-method/references/never-do.md | 10851 | 10797 | -54 |

Versions: design-expert 2.1.94→2.1.95, ai-pilot 1.2.89→1.2.90 (plugin.json + marketplace.json).

## Proof
- bun test: 371 pass, 0 fail. tsc --noEmit: exit 0.
- grep for the old lines ("no invented prices", "show an example result", "scope note forbidding", "no unsourced claims/false") finds 0.
- Challenger: UNCERTAIN, fix 3 REFUTED (it blocked relaying legitimate gaps, :148/:162/:173). Resolved by narrowing it to "neither it nor a later relay adds an FAQ or example label or drops offer, prices, hours or address". Judge prompts and "ask us" copy added to fix 1 and item 12. SKILL.md:85 summary aligned.

## Round 2 (coordinator go)
- skill-creator.toml edit blocked by hook, verbatim: `PreToolUse:Edit hook error: [BLOCKED] Design pipeline — BLOCKED: design-expert can only write .html, .css, .json, .md, and motion*.js files.` Not applied.
- Proposed text for line 32 (net -9 bytes, measured): (Codex auto-discovers `.agents/skills/*/SKILL.md` from the cwd up to the repo root, no trust step); pitfalls.md (known traps and fixes; history in `LESSON.md`); commit cycle = update in place only the `references/` file(s) the diff affects; "Facts come from the project's own files, never invented; missing facts and `<!-- mock -->` values are never recorded."
- Challenger #2: REFUTED (design-method:240 dropped the owner exception; the first toml proposal was +17 bytes and covered only pitfalls). Resolved: "Unless the owner asks," restored; lead :97 "unasked FAQ … drops or defers"; item 12 "= blocking gap"; toml proposal rewritten (all references/ files, mock values, keeps "never invented"). Net diff now -11 bytes (design-method -75, review-procedure +61, design-review +43, lead-orchestration +14, never-do -54). bun test 371 pass / 0 fail; tsc 0.

## Not verified
- Content of the encrypted lead→designer messages (48c L395).
- Effect on a real run (run 49 not launched).
- The 04-review/claude.md judge prompts ("Rien n'est inventé … correct") come from the harness, which is out of scope.
- skill-creator.toml (project-skill pitfalls.md "do not treat hours/address/prices as confirmed") was not edited, and it was not proven to have been read.
