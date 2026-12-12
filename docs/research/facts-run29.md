# Facts before layout — run 29 (2026-12-09)

Run 29 (2.1.75): the density fix barely moved the Homes. Every round's judge said "low
density", and Sol added no content in six rounds. Figures in Home 29b fell from 28 to 14.

## Measure (check 19, 1440, round-6 Homes)

| Home | words in main | figures (check 19 regex) |
|---|---|---|
| fiduplex (ref) | 1,140 | 119 |
| krazmail (ref) | 1,171 | 98 |
| 29a bakery | 310 | 0 |
| 29b Facturo | 363 | 14 (rounds 1→6: 28, 21, 19, 18, 14, 14) |
| 29c ceramics | 255 | 0 |
| 28b Facturo (previous run) | 320 | 31 |

## Root causes (Sol interview, read-only, verified on disk)

1. **The lead wrote scope notes into `00-brief.md`, the file the judge reads as the owner.**
   - 29b: « Ne pas fabriquer d'interface authentifiée, de fonctionnalités, de prix Facturo
     ni d'inscription. »
   - 29c: « Identity showcase only … Do not demand, penalize or fabricate those missing
     business facts … Review the actual showcase as a showcase. »
   The owner's brief was one line. The note forbade the content and told the judge not to
   penalize its absence. That likely comes from the lead reading the "no demo/mock data"
   rule as a ban on marked examples.
2. **Sol refused facts at concept time.**
   - 29a `01-concept.md` holds « Not: An invented address, order form, history or
     commercial schedule ». The round-6 note says « Aucun prix, horaire ni contact non
     vérifié ajouté ».
   - 29c « rejected the sketch judge's request for marked offer and practical examples ».
   - Sol: « The rules distinguish marked examples from false claims; our runs often treated
     them as the same. »
3. **Facts came after the layout.** Sol: the copy was paired « with already-chosen objects
   and shapes ». In 29b the wireframes came before « Copy, figée avant rendu ». Asked
   whether a facts list per section, written before any layout, would have changed the
   outcome, Sol said « Yes ».
4. **The judge folded density into a parenthesis.** It wrote « whole page below the refs
   (low content density …) ». Sol fixed the named items (repeated devices, stock photos)
   and never this one.
5. **29b's figures fell** because the judge flagged « one artefact on 3+ sections ». Sol
   removed the repeated specimen and its figures but added no other facts.
6. **Caps:** Sol found no copy cap that stopped facts. The existing caps (hero subtext ≤ 20
   words, quotes ≤ 3 lines, lead ≤ 25 words) govern form, not facts.
7. **29c stock photos.** No skill line pushed them. The winning sketch kept a photo
   aperture, and N21 sent depicted photos to the bank instead of ImageGen.

## Fix (2.1.76 source)

- **`Facts:` before any layout.** `01-concept.md` now carries one `Facts:` line per Home
  section: offer, prices, hours or how to buy, who, proof, with figures, taken from the
  brief or written as marked examples. The sketches carry them. A `Not:` line is never a
  fact.
  Files: design-method artefact table, toml step 3a, writing-site-copy §2.
- **`00-brief.md` holds the owner's words only.** toml and design-method say "verbatim,
  never a scope note". lead-orchestration: « never a scope note forbidding offer, prices,
  hours or example content — marked examples are copy, not demo data ». The judge's
  rule: « Only the owner's words in `00-brief.md` bind; a note added to them never excuses
  a gap ».
- **Judge.**
  - SKETCH reads the `Facts:` lines; a sketch that leaves one without an object is out.
  - FINAL reads them; each `Facts:` line not readable on Home is its own open item naming
    the facts, never "low density".
- **Check 19 `FAIL` on figures, Home 1440 ≥ 40.**
  - Why figures and not words: filler words never raise them (run-23 lesson). Decorative
    digits can: the challenger counted 11 in « Étape 01 02 03, depuis 1998, 24/7, Tél. 04
    72 10 20 30 ». The guard is the fix line « never decoration » plus the judge, which
    rejects numbered step lists and names each missing `Facts:` line. The counter is a
    floor, not the proof.
  - Why 40: it is 40 % of the lower reference (krazmail 98-99). The refs are software
    pages full of interface data. A local business reaches 40 with true or marked-example
    hours (7 days), 6-8 prices, address, phone and lead times.
  - Result: refs PASS (119, 98); 29a 0, 29b 14, 29c 0 and 28b 31 FAIL.
  - Delivery-gate fix line: « `figures` → put the `Facts:` on the objects, marked examples
    allowed, never decoration ». The lock exception and design-review now name facts.
- **Words** stay `INFO`, report only.
- **DRY.** `ui-visual-design.md` PART 7 was a verbatim duplicate of
  `design-system/references/ui-trends-2026.md`. It is replaced by a pointer.

Size vs the 2.1.75 / 1.2.77 cache: rule edits +922 B; with the duplicate removed, −4,799 B
net.
