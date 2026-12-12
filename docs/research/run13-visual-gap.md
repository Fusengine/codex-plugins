# Run 13 vs the owner's references — visual gap and its root cause in the skills

Date: 2026-12-07. Owner verdict on run 13 (verbatim): « le site est pas design tu te fiche de moi ».
Bar: krazmail.app and fiduplex.ch (owner, 2026-12-06). Diagnosis only — no skill edited.
Owner constraint carried into the recommendation: « non j'aime rien la c'est une question de skill »
→ skill content only, no hook, no new gate layer.

## 1. Captures (fuse-browser, system Chrome headless, scrolled to end then back to top)

All under `docs/research/run13-captures/`:

| File | Page | Viewport | Note |
|---|---|---|---|
| `run13-home-1440.png` | run 13 `index.html` | 1440 full page (5330px) | light scheme: pale pink paper, plum serif |
| `run13-home-1440-dark.png` | same | 1440 full page | dark scheme: the "dark plum" page the owner saw |
| `run13-home-390.png` | same | 390 full page (8073px) | dark scheme |
| `krazmail-home-1440.png` | krazmail.app/fr/ | 1440 full page (15743px) | pinned scroll scenes render as empty bands in a static capture |
| `krazmail-read-scene-viewport-1440.png` | krazmail, "Lisez dans l'ordre" | 1440 viewport | what a pinned scene actually shows: laptop + drawn mail client |
| `krazmail-home-390.png` | krazmail | 390 full page | |
| `fiduplex-home-1440.png` | fiduplex.ch/fr/ | 1440 full page (7852px) | pricing / key-facts / FAQ blank: scroll reveal not fired in capture (same as `ref-sites.md`) |
| `fiduplex-home-390.png` | fiduplex | 390 full page | same reveal caveat |

Earlier reference captures (`docs/research/ref-sites/`) remain valid; numbers below are DOM-measured so the
reveal/pinned-scene blanks do not affect them.

## 2. Method

- **DOM inventory** — raw HTML of each home (`curl` for the refs, `dist/index.html` for run 13), parsed with
  Python `html.parser`: per top-level `<section>` in `<main>`, element count, words, `img`/`svg`/`figure`/
  `li`/`dl`/`button`; page-level count of class names matching `pill|badge|chip|tag|status|kbd|key` and
  `card|tile|panel|window|mock|device|phone|screen|app`.
- **Geometry** — run 13: read from `pages.css` `grid-template-columns` per section class. Refs: read off the
  captures, one shape per section.
- **Screens carrying a visual object** — page height / 900px viewport; a screen counts if it shows at least
  one non-text object (photo, drawn interface, card set with surface, data table, pill board, colour band).
- **Motion** — `grep @keyframes|transition` on run 13 CSS; refs from the captures and prior measurement.

## 3. Section by section

### krazmail.app (8 sections in `main`, 3,211 words incl. drawn-UI text)

| # | Section | Visual device |
|---|---|---|
| 1 | Hero "Tout votre courrier." | centred headline, mono chip above, 2 CTAs, provider marquee (Gmail, Outlook, iCloud…) on a lit gradient |
| 2 | Lisez dans l'ordre | pinned scene: drawn MacBook + full mail-client window (avatars, grouped threads, counters, timestamps), dark ground |
| 3 | Envoi différé | dark band, light-beam halo, drawn schedule-send picker with 3 option buttons, mono caption |
| 4 | Clair ou sombre | light band, same UI in two glass themes side by side |
| 5 | Les petites choses | bento: 6 tiles of unequal size, each a drawn micro-UI (keyboard list, toggles, "NEW" pill) |
| 6 | Les mains sur les touches | dark band, drawn keycaps (⌘ J K E H) as the composition |
| 7 | Mac d'abord | device carousel, 7 `<figure>`, 37 inline SVG |
| 8 | Final CTA | app icon object, centred CTA, then 4-column footer |

Every section has a different geometry (8/8), a drawn object, and a mono label/chip. Backgrounds alternate light
and dark ~6 times. Headings: roman + italic accent second half on every h2. Motion: pinned scroll scenes,
marquee, reveals.

### fiduplex.ch (7 sections, 1,279 words)

| # | Section | Visual device |
|---|---|---|
| 1 | Hero "De la photo du ticket au dossier prêt à exporter." | 2 audience chips, text + **drawn phone** (receipt capture) + **drawn desktop dashboard** (KPIs, table with Validée / À contrôler status pills), on a faint grid |
| 2 | Le trajet d'une pièce | sticky 6-step stepper: numbered markers on a vertical rail, role tags (Employé, Automatique, Fiduciaire), "Décision n sur 4" buttons, drawn phone + desktop mock on the left |
| 3 | Deux côtés d'un même dossier | 2 audience cards: one dark navy, one light, each with a photo, chips, CTA |
| 4 | Un abonnement par organisation | pricing: 10 `li` with SVG checks, button |
| 5 | Ce qu'il faut retenir | key-facts `dl` (label / value, mono) |
| 6 | Ce qu'un cabinet demande d'abord | FAQ with 9 SVG disclosure icons |
| 7 | Le mois prochain… | saturated blue band, floating status pills drawn as a flow (Envoyée → Lue → Transmise → Validée → Rapprochée → Exportée) |

7/7 distinct geometries; 56 pill/chip/status class hits; 4 surface shifts (grid-tinted hero, white, navy card,
blue band).

### Run 13 "La Mie Levée" (9 sections, 1,113 words)

| # | Section | Visual device |
|---|---|---|
| 1 | Hero | wordmark h1 + text + one button, then a 3-photo film strip (Pexels) — the only composed object |
| 2 | Au comptoir | **h2 left / paragraph right**, then a hairline-ruled `dl` of 6 text rows (no price, no status) |
| 3 | Le panier au fil des saisons | **h2 left / 2 paragraphs right**, hairlines — added by the check-19 retry ("added seasonal service context", `review.md`) |
| 4 | Du levain à la grigne | the one tinted band: photo left / numbered text list right |
| 5 | Miche, baguette et tartines | **h2 left / paragraph right**, then 3 text columns over hairlines |
| 6 | Garder sa croûte | **h2 left / 3 paragraphs right** |
| 7 | Un panier à partager | **h2 left / paragraph right**, then 2 text columns |
| 8 | Les questions du comptoir | **h2 left / paragraph right**, then 2-column text FAQ |
| 9 | Avant de passer | **h2 left / paragraph + text link right** |

7 of 8 body sections open with the same `h2 | prose` two-column row (`.section-lead` 1fr/1.07fr ×4,
`.split-rule`/`.visit-strip` 0.8fr/1.2fr ×3), each closed by a 1px hairline. 0 SVG, 0 cards, 0 pills,
0 tables, 0 prices, 0 hours, 0 map, 0 transitions, 0 keyframes. Dials declared: variance 6, density 4,
motion 1.

## 4. Gap table (numbers, method in §2)

| Metric | krazmail | fiduplex | run 13 |
|---|---|---|---|
| Sections in `main` | 8 | 7 | 9 |
| Distinct section geometries | 8 | 7 | **3** (hero strip, h2\|prose row, photo\|list) |
| Body sections sharing one row template | 0 | 0 | **7 of 8** |
| DOM elements in `main` per 100 words | **87** | **89** | **11** |
| Elements per section (min–max) | 147–519 | 16–584 (median 52) | **5–23** |
| Inline SVG in `main` | 54 | 18 | **0** |
| `<img>` | 0 | 2 | 4 |
| Drawn interfaces / objects (mockups, keycaps, stepper rail, pill flow) | ≥ 7 | ≥ 5 | **0** |
| Pill / chip / status / key class hits | 46 | 56 | **0** |
| Card / panel / window / device class hits | 39 | 23 | **0** |
| Screens (900px) carrying a non-text object | all | all (reveal blanks excepted) | **2 of 6** |
| Visual objects per 1000px | ≥ 0.5 drawn scenes + chips everywhere | ≈ 1.5 | **0.75**, all photos, in 2 sections |
| Background / surface shifts down the page | ~6 (light↔dark bands) | 4 | **1** (one tinted band) |
| Colours used as information (status, roles) | many | green / orange / blue status | **1 accent** |
| Motion | pinned scenes, marquee, reveals | sticky stepper, reveals | **none** (0 transition, 0 keyframes) |
| Words / sections / h2 (check 19) | 1,184 / 9 / 7 | 1,283 / 7 / 6 | 1,127 / 9 / 8 — **PASS** |

Reading: run 13 now matches the references on every number check 19 measures and misses them on every number
it does not. The references put ~8× more built markup behind each word: their words sit inside objects
(mock windows, pills, cards, steppers); run 13's words sit in paragraphs.

## 5. Root cause in the skills

Paths relative to `plugins/design-expert/`. Two kinds of cause: **(A) text that removes a device the
references use**, **(B) positive instructions that exist but are scoped out or count the wrong thing**.
(B) is the larger cause.

### B — positive instructions that never reach the body

1. **The only per-section visual instruction is switched off in the lane GPT runs.**
   `skills/design-method/references/body-sequence-bank.md:351` — L1 "Visual matter per section": price
   table, dated board with status pills, stepper with hour markers, key-facts list in mono, quote cards,
   hours table + SVG street map, "No two consecutive sections share a geometry". Run 13 used L1's sections
   and copy but none of this. Reason: `skills/taste-first/SKILL.md:62-63` scopes L1 to "which sections the
   page carries and how much final copy each holds — **never its look, composition or hero**". The visual
   half of L1 is declared out of scope by the lane that owns brand generation.
2. **One device for the whole page.** `skills/taste-first/SKILL.md:72-73` — "Name the **single** dominant
   visual device". Run 13's device = the hero film strip; nothing asks for anything after it.
   `skills/taste-first/SKILL.md:176-179` then forbids adding "a new visual device" after the lock.
3. **Every visual test stops at the first viewport.** `skills/taste-first/references/generation-method.md:108-112`
   (removal test: "if the **first viewport** still works with the image removed"), steps 1, 4, 8 (hero draw,
   ASCII wireframe "of the first viewport", pixel loop on "first frames"). Checkpoint 1 judges first frames only
   (`taste-first/SKILL.md:129-150`). No step plans or tests sections 2-9.
4. **The density fix is copy.** `skills/taste-first/SKILL.md:180-185` and the check-19 Delivery gate
   (`skills/design-review/references/pre-flight-checklist.md:629-667`): a FAIL is fixed by "add real domain
   sections with real copy". Run 13's `review.md` shows exactly that: attempt 1 "added seasonal service
   context to home" → section 3, a pure text row. `skills/ux-copy/references/writing-site-copy.md:46`
   ("Cutting copy is never the fix") reinforces copy volume; nothing reinforces object volume.
5. **The on-screen inventory accepts prose.** `skills/design-method/SKILL.md:358-361` (Gate 0 artefact 4)
   counts "tables … and display-scale type objects"; run 13's inventory lists "pairing guide; preservation
   notes; visit and FAQ lists" — paragraphs counted as matter. The screen-holding floor that would catch an
   empty page only fires at `VISUAL_DENSITY ≤ 3` **and** `DESIGN_VARIANCE ≥ 6`
   (`skills/design-method/SKILL.md:138-141`); run 13 declared density 4 → floor never armed.
6. **Floors that pass trivially.** Check 15 image floor = ≥ 1 `<img>` (`pre-flight-checklist.md:318`);
   check 16 motion floor applies only when `MOTION_INTENSITY > 4` (`pre-flight-checklist.md:367`) → motion 1
   passes with zero motion; check 19 measures words / sections / h2 only (`pre-flight-checklist.md:546-552`).
7. **The corpus page read was the one whose register is hairlines.** Run 13 cites "Parley §11 (structural
   hairlines)"; `skills/design-web/references/design-inspiration.md:84-85` routes light pages to
   `tokens-parley.md §11` ("the hairline replaces the glow"; `tokens-parley.md:159` "a page whose whole
   register is restraint"). GPT took the hairline and left parley's 4 floating interface mocks, phone chassis
   and 21 SVG (`design-method/SKILL.md` density table). The taste-first lane also forbids opening the owner's
   references before Checkpoint 2 (`agents/design-expert.toml:137-141`), so the bar is never seen while
   building.

### A — bans that remove devices the references use

The references themselves fail these rules:

| Rule (path:line) | What it removes | krazmail | fiduplex |
|---|---|---|---|
| `generation-method.md:128-130` "no eyebrow label … no chip or badge … Cards only where they contain an interaction (cardless by default)" | chips, labels, cards | mono chip on every section, 6-tile bento | 56 chip/pill hits, 2 audience cards |
| `generation-method.md:134` "One accent colour" | colour as information | multiple | status green/orange + blue |
| `never-do.md:35` N5(d) spaced-caps eyebrow on 2+ sections = fail; `pre-flight-checklist.md:26` eyebrows ≤ ceil(sections/3) | section labels | 7/7 | "LE TRAJET D'UNE PIÈCE", "POUR QUI" |
| `never-do.md:35` N5(c) split hero; `generation-method.md:25` "never a 50/50 split" | text + product hero | — | hero = text left / drawn dashboard right |
| `never-do.md:36` N6, `never-do.md:45` N15, `pre-flight-checklist.md:37` check 3 theme lock | dark / colour bands, dark card | ~6 light↔dark bands | navy card + blue band |
| `never-do.md:50` N20 accent-italic heading ≥ 2 = BLOCK | italic accent heading | every h1/h2 | h1 accent words |
| `never-do.md:49` N19 inline SVG icons (web stacks; static HTML exempt) | drawn icons | 54 SVG | 18 SVG |
| `agents/design-expert.toml:152` "no cards in the hero" | hero product cards | — | KPI cards in hero dashboard |

These bans were added against real slop (cream + serif + italic, eyebrows everywhere). But each removes a
device with no positive replacement in the body, so GPT's safe output is what is left: type, hairlines,
paragraphs. Per the owner's standing rule (improve, never regress), they are reported here, not proposed for
removal — see recommendation 5.

## 6. Recommended skill-content change (positive, measurable from a capture, no new gate)

1. **Re-scope L1's visual half into the lane.** `taste-first/SKILL.md:59-66`: the L1 "Visual matter per
   section" line (`body-sequence-bank.md:351`) binds like its sections and copy — it lists objects, not a
   look. Keep "never its look" for palette, type and hero only.
2. **One visual object per body section, from a named vocabulary.** Add to `taste-first/SKILL.md` §Art-direction
   work (after the dominant-device line) and to `generation-method.md` step 4's plan: each body section names
   its object, drawn from the references' vocabulary transposed to the subject — drawn interface or document
   (receipt, order slip, label, ticket), data table with real-looking values, status-pill board, numbered
   stepper with markers and durations, card set with distinct surfaces, key-facts list in mono, diagram / SVG
   map, treated photograph, full-bleed colour band. Paragraphs, prose columns and text-only lists are not
   objects. Measurable on the 1440 capture: every 900px screen shows ≥ 1 object (refs: all screens; run 13:
   2/6).
3. **Distinct geometries.** Promote L1's "no two consecutive sections share a geometry" to the lane and
   quantify it: ≥ 6 distinct section shapes on a 7-10 section home, ≤ 2 sections sharing one shape (refs 8/8,
   7/7; run 13: 3 shapes, 7 sections on one).
4. **Extend existing tests past the fold** (no new gate): the removal test (`generation-method.md:108-112`) and
   the pixel loop (step 8) run on every section; the check-19 Delivery gate fix (`taste-first/SKILL.md:180-185`,
   `pre-flight-checklist.md` §19) says "add a real domain section **with its object** and its copy", never a
   text row. Gate 0 artefact 4 (`design-method/SKILL.md:358`) excludes prose from the count. Optionally, check
   19's existing script prints one more measured line — `main` elements per 100 words (refs 87–89, run 13 11) —
   reported against the refs, inside the gate it already is.
5. **Add positive counterparts to the bans, do not lighten them.** For each ban in §5 A, one sentence saying
   what the references do instead, so the device survives in its non-slop form: a label is allowed when it
   is a mono chip carrying a fact (role, status, date), not a decorative spaced-caps eyebrow; status colours
   are information, not a second accent; a colour or dark band is allowed as a designed series of ≥ 2 bands
   tied to the content (krazmail's alternation), not one inverted slab; cards are allowed when each carries
   distinct content (audience, plan, day board). Whether N6/N15/check 3 and N20 should accept what the owner's
   own references ship is an **owner decision** — flagged, not changed.
6. **Let the lane see the bar while building.** `agents/design-expert.toml:137-141` forbids opening the owner's
   references before Checkpoint 2. The owner-named sites are the bar (2026-12-06 decision); allowing a
   capture of them as a vocabulary source for recommendation 2 (devices, not palette or copy) is also an
   owner decision.

## 7. Not verified

- krazmail's pinned scenes and fiduplex's revealed sections are blank in static full-page captures; their
  content is DOM-counted and seen in viewport captures, not in one full image.
- "Screens carrying a non-text object" for the refs is read off captures plus DOM, not computed by a script.
- Whether GPT follows recommendations 1-4 can only be proven by a new run captured side by side with the refs.
