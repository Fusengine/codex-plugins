# Run 45: depth and motion gap, first drafts vs the bar

Date: 2026-12-11. Scope: why Sol's first-draft brand Homes (45a bakery, 45b Facturo, 45c ceramics) are clean but thin and static. Owner: « ça peut être mieux », « beau et propre », « pas le faire grossir mais l'améliorer », « avec des animation ».

## 1. Measurements

Captured at 1440×900 with puppeteer-core and system Chrome, from local `file://` renders.
- Script: `/private/tmp/claude-501/s/635742353094/scratchpad/depth/measure.mjs`.
- Motion counts: grep over each site's CSS, JS and `index.html`.
- krazmail and fiduplex: height read from the stored PNGs only. There is no source to grep.

Column key:
- **objs/scr**: count of img + svg + video + table/dl + quote, divided by the number of screens.
- **×**: largest font size divided by the median `<p>` size.
- **kf / trans / hover / RM / IO**: number of `@keyframes`, `transition:`, `:hover`, `prefers-reduced-motion` and `IntersectionObserver` occurrences.

| page | height px | screens | sections | words | objs/scr | price/hours blocks | type max/body (×) | kf | trans | hover | RM | IO |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **45a bakery** | 2591 | 2.9 | 4 | 92 | 2.1 | 0 | 116/22 (5.3) | 0 | 0 | 5 | 0 | 0 |
| **45b Facturo** | 1978 | 2.2 | 3 | 198 | 2.7 | 0 (3 € in invoice) | 90/16 (5.6) | 0 | 4 | 9 | 1 | 0 |
| **45c ceramics** | 3699 | 4.1 | 4 | 229 | 1.7 | 0 | 140/16 (8.8) | 0 | 0 | 3 | 1 | 0 |
| krazmail (bar) | 15703 | 17.4 | ~9 | n/a | n/a | n/a | n/a | n/a (no source) | | | | |
| fiduplex (bar) | 7852 | 8.7 | 7 (hero UI, steps+mocks, duo, 3-tier pricing, FAQ, footer) | n/a | n/a | pricing ×3 | n/a | n/a (no source) | | | | |
| xai (min recode) | 3884 | 4.3 | 5 | 449 | 8.8 | 0 | 5.1 | 11 | 34 | 32 | 2 | 4 |
| recodes, median of 15 | 8951 | 9.9 | 9 | 788 | 5.8 | 1-43 € hits | 4.9 | 3 | 17 | 13 | 3 | 4 |
| recodes, range | 3884-13394 | 4.3-14.9 | 5-15 | 231-1847 | 1.3-21.5 | — | 1.4-19.2 | 0-36 | 8-34 | 5-32 | 2-6 | 3-10 |

The three biggest gaps:
1. **Depth.** The drafts run 2.2-4.1 screens and 3-4 sections. The recode median is 9.9 screens and 9 sections; fiduplex is 8.7 screens. On words per page the drafts reach 12-29 % of the recode median.
2. **Real content blocks: 0 in every draft.** The briefs dropped them on purpose:
   - 45a: "no testimonials, price grids", "no invented contact details".
   - 45b: "Drop pricing, testimony".
   - 45c: "aucune donnée commerciale supposée".
   fiduplex carries product UI, a 3-tier pricing block and FAQ. The recodes carry pricing, calculators, product windows and named cases.
3. **Motion: zero.** Every draft has 0 `@keyframes` and 0 `IntersectionObserver`, and the dials were set to MOTION 1-2 ("no marketing animation"). All fifteen recodes ship IntersectionObserver reveals (3-10), 8-34 transitions, 5-32 `:hover` and a `prefers-reduced-motion` path. Their motion dials run 3-7. The krazmail capture shows blank bands, which are unrevealed scroll reveals.

Type contrast is not a gap: the drafts sit at 5.3-8.8×, against a 4.9× recode median.

## 2. Lines that made the draft thin and static

The brand + generate case runs through the `taste-first` lane. That lane gates on the **first frames only**, then sends the agent to "Implement the locked frames faithfully. After lock, load only the platform and technical skills". So:
- `design-motion` is never loaded;
- `register/brand.md` §4 (brand motion > 4) is never loaded;
- `moves/generate.md` step 8 is never loaded;
- the body below the first frame is never specified.

Secondary causes:
- **Reference study (design-method §Reference study, step 2).** It looks at hero, objects, rhythm, radius and finish. It never looks at section count, content blocks or motion.
- **Missing facts.** No rule said what to do with a fact the brief lacks. The existing mock convention (`copy-self-audit` §3, never-do N4) covered only numbers and tool states, so Sol dropped the blocks.
- **Reference-bar comparison (never-do §The reference bar).** It compares only the sections the build has, so an absent block kind never counts `worse`.
- **Motion dial wording.** The motion band "calm (< 4) subtle fades/hovers only" and the fallback line "motion is added on evidence, not assumed" both let 1-2 mean zero motion. The public-sector preset sat at 2, below the anchor on disk.
- **design-motion wording.** "Runs only after the static body exists", "already-settled layout" and "Most … ideas should die at question 1" read as a later, optional pass.
- **review-procedure rule 11.** It flags only animations that `design-system.md` promised, so a page that promises none passes with no motion.
- **`ai-pilot/lead-orchestration`.** It defers to never-do §The reference bar. No line in it causes the gap, so it was not edited.

## 3. Edits

Line rewrites only. No section was added and no edited file grew. Byte counts are taken before these edits and after them.

| file | before → after (bytes) | change |
|---|---|---|
| `design-expert/skills/taste-first/SKILL.md` | 9625 → 9625 | Implementation: carry the frames down the page at the studied references' depth. Each section holds a block the subject owns (price list, hours and address, booking, classes, product in use). A missing fact is drafted plausible and marked `<!-- mock -->` in HTML only, never dropped. Motion ships at `MOTION_INTENSITY` ≥ 3 (scroll reveal, hover, one signature motion) via `design-motion` with reduced-motion. The motion skill is now loaded after lock. Step 5: the sed-loaded quota and Lookalike lines do not bind the lane. Redundant prose compressed. |
| `design-expert/skills/design-method/SKILL.md` | 32267 → 32253 | Reference study: step 2 now studies how many sections run, what content block each carries, and what moves. Step 3 records the section count, content blocks and motion the page matches. Gate 0 artefact 4: each section names its subject-owned block; a missing fact becomes an `<!-- mock -->` and is never dropped; only claims need a source. |
| `design-expert/skills/design-method/references/never-do.md` | 10884 → 10871 | Reference bar: a block kind the bar carries (prices, product in use, practical facts, proof) with no subject counterpart counts `worse`, and so does a page with no motion. |
| `design-expert/skills/design-method/references/moves/generate.md` | 16329 → 16300 | Step 8: "Intensity follows the register (`brand` can be expressive…)" becomes "Apply motion in this draft: scroll reveals and hover states, plus one signature motion in `brand`". |
| `design-expert/skills/design-system/references/design-read-dials.md` | 6567 → 6534 | Calm band now reads "short reveals and hovers, still shipped (floor on disk 3; all fifteen references ship both)". Fallback MOTION 3 is now "never zero". Public-sector preset motion 2 → 3. |
| `design-expert/skills/design-motion/SKILL.md` | 11154 → 11120 | Description, objective and When now say the motion layer ships **in the first draft** once the static body exists: reveals, hover, one signature motion. It is never deferred and never used to hide an unfinished layout. Q1 now says frequent UI actions die and page entrance, hover and signature motion pass. |
| `design-expert/skills/design-motion/references/animation-decision-framework.md` | 3604 → 3578 | The Q1 line is aligned with the design-motion SKILL. |
| `design-expert/skills/design-review/references/review-procedure.md` | 21732 → 21707 | Rule 11 adds a blocking fail for a page with no scroll reveal and no `:hover` transition. Two rationale tails compressed. Rule 12 (hedge fix) is untouched. |

Prior text, quoted:
- taste-first Implementation: "Implement the locked frames faithfully. After lock, load only the platform and technical skills required to build and validate the surface."
- design-method step 2: "…the rhythm between sections, the radius scale, and the finish (shadows, hairlines, masks, glow)."
- dials: "**calm** (< 4) subtle fades/hovers only" and "(restraint by default; motion is added on evidence, not assumed)".
- design-motion description: "Use when adding or reviewing motion on an already-settled layout or component".

## 4. Proof

- `bun test`: 371 pass, 2 skip, 0 fail. One intermediate fail in `taste-first-contract.test.ts` ("without rationale or replacement direction") was fixed by keeping that clause.
- `bunx tsc --noEmit`: exit 0.
- Challenger: the first verdict was REFUTED, with four findings:
  - sed-range contradiction;
  - mock and motion floor missing from taste-first;
  - motion not measurable at review;
  - mock marker inconsistent.
  All four were fixed in the edits above.

## 5. Round 2 (coordinator corrections after challenger REFUTED)

Edits:
- **never-do reference bar.** "Proof" now means proof the brief gives, and a block the brief excludes never counts `worse`.
- **taste-first Implementation.**
  - The depth to match is section count, content blocks and motion, never the sequence.
  - A missing fact is written plainly, with `<!-- mock -->` in HTML only; stats, clients and quotes stay sourced.
  - FAQ only if the brief asks (`brand.md` §2).
  - No visible line about the page's images, the site or the product's status.
- **design-web.** The canon line drops `faq`.
- **photos-images.** Trimmed below its HEAD size.
- **Wording.** "signature motion" is now "subject motion" everywhere, to avoid a clash with taste-first's Forbidden "signature element".

Final bytes (before this mandate → now):

| file | before | now | change |
|---|---|---|---|
| taste-first | 9625 | 9827 | +202 |
| design-method SKILL | 32267 | 32269 | +2 |
| never-do | 10884 | 10860 | -24 |
| generate | 16329 | 16298 | -31 |
| design-read-dials | 6567 | 6534 | -33 |
| design-motion SKILL | 11154 | 11096 | -58 |
| animation-decision-framework | 3604 | 3576 | -28 |
| review-procedure | 21732 | 21707 | -25 |
| design-web SKILL | 14988 | 14980 | -8 |
| photos-images (vs HEAD) | 19596 | 19593 | -3 |
| **net** | | | **-6** |

Checks: `bun test` 371 pass, 0 fail; `bunx tsc --noEmit` exit 0.

Challenger round 2: **CONFIRMED** (nothing blocking). The two weak points it raised were fixed afterwards:
- the missing "claims need a source" carve-out;
- the "signature" name clash.

One residual, which belongs to the earlier hedge set: review rule 12 now reads "stats, clients". Invented spec numbers are caught by `copy-self-audit` §3 only.
- Not done:
  - no fresh Codex run 46 to measure the effect;
  - harness, `~/.codex` and AGENTS.md untouched;
  - no commit.
