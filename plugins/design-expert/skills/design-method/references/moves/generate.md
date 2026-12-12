---
name: generate
description: "Full production pipeline for a page/screen — studies the reference templates first, then runs a comparative Exploration Gate (three divergent directions, three distinct body sequences, judged blind), then orders and FORCES consultation of the frozen taste-reference system (register, references, tokens, hero treatment + body sequence, components, layout-discipline, body, motion) instead of improvising."
---

# Generate — Full/Page Production Move

The generation move turns a locked brief (design-method/SKILL.md Gate 0) into markup, in a
fixed order: every step names the source it pulls from, read, never recalled from memory.

The order is: register (Step 1) → **the reference templates opened and studied** (Step 2) →
Exploration Gate (directions sketched with the references already seen) → tokens, structure,
components, body, motion (Steps 3-8). Nothing is sketched or structured before Step 2.

### When to use

- **FULL** — new project, no `design-system.md` yet. Step 2 runs the reference study, reads
  the corpus markdown, then **2 real sector sites** for register.
- **PAGE** — `design-system.md` exists. Step 2 as FULL but **1** sector site (0 when the
  register is locked in writing); Step 3 reads `design-system.md` first.
- **Prerequisite:** Gate 0 in `design-method/SKILL.md`, locked; if not, run it first.
- **Not for:** COMPONENT scope (single element — skip step 2 sourcing, reuse existing tokens) or
  MOBILE scope (iOS/Android — platform HIG/Material references, no web browsing): other moves.

## Steps 1-2 — register, then the references

1. **Load the register.** Read `../register/brand.md` or `../register/product.md`
   (whichever Gate 0 picked) in full before any other step; it arbitrates Signature
   Dominance and the Focal-Block Floor later.

2. **Source taste — the references first, sector second.** Follow
   `../../../design-web/references/design-inspiration.md`, in its fixed order:

   **2a. The reference templates (mandatory, always).** Run `../../SKILL.md` §Reference study:
   pick the 2-3 nearest of the fifteen `refs-design/*-recode/`, open each render and scroll it,
   read its `index.html` and `styles.css`, write the 3-5 lines of what you take from each.
   Then read `../../../design-web/references/refs-design/README.md` and **at least two
   `tokens-*.md` sections** for the values of those techniques. Name in the plan which
   references and sections you used and what each gave.

   **2b. Sector register (2 sites for FULL, 1 for PAGE, 0 if the register is already
   locked in writing).** `browser_serp_batch` on the client's real vertical, then browse
   real production companies in it — **for register only** (vocabulary, codes, level of
   formality). Template platforms (`*-wbs.framer.website`, `*.webflow.io`, themeforest, any
   `/templates` path) are **banned as a taste source**.

   **Never reproduce one reference's exact section sequence or copy its files.** The page's
   structure is your own, built at the level of the studied references — their hero
   composition, object build, rhythm and radius. `../macrostructure-bank.md` and
   `../body-sequence-bank.md` are optional pointers only. 2a must
   actually be done (pages opened, code read, sections cited) and 2b actually run
   (screenshots taken) — never marked done because it was "considered."

## Exploration Gate — three directions, after the references

Runs **after Step 2**, whenever this move has a page body to decide: the three directions
are sketched by an agent that has already seen the references, so each one is aimed at that
level. It replaces a single fiat pick with three directions judged against each other, and is
where the Gate 0 Tone artefact (`../../SKILL.md` Gate 0, item 1) comes from when tone is in
play. Its output is always at least a locked pair — hero treatment + body sequence — that
Step 4 records rather than re-decides.

### Scope — what is in play, per scope × register

| Scope | Register | Exploration | Axes in play |
|---|---|---|---|
| FULL | brand | Full | tone/POV · palette family · hero treatment · body sequence · signature element |
| FULL | product | Reduced | hero treatment · body sequence · unit of progression (`../register/product.md` already bounds tone, density and motion) |
| PAGE | brand | Reduced — structure only | hero treatment · body sequence (tone, palette and register are locked in `design-system.md`) |
| PAGE | product | Reduced — structure only | hero treatment · body sequence · unit of progression, read through the screen's primary task (`../register/product.md` §2) |
| COMPONENT | either | None | — (no page body; Gate 0's Tone stays the direct pick) |

MOBILE scope is outside this move. **Reduced is not lighter:** same sketches, challenger,
lock and salvage — only the axes shrink; a locked axis is not reopened.

### 1. Fan out 3 divergent sketches

Via `spawn_agent`, spawn 3 parallel sub-agents, each producing one **text-only** direction
sketch (no HTML/CSS, no screenshots, no further sub-spawn — depth-5 ceiling). Each is handed
the Step 2 reference-study lines and states, in prose, only the axes in play:

- **Body sequence — mandatory.** Name, section order, and one line stating what its principle
  becomes **for this subject** (`../body-sequence-bank.md` rule 1: the source wording recopied
  is a lifted composition).
- **Hero treatment** — chosen to serve that sequence (`../macrostructure-bank.md` names
  common ones; optional).
- **Unit of progression** (product register) — what one step demonstrates and how the reader
  knows they advanced.
- **Tone/POV**, **palette family**, **signature-element idea** — FULL only, where in play.
- **Which studied techniques it builds on** — from the Step 2 lines, never a reference's
  structure.

**The three body sequences must be distinct on their principle**, not just their label; two
sketches on one principle are one direction rendered twice — re-fan one of them.

### 2. The fourth road — a sequence that is in no bank

The bank's fifteen entries are observations, not a list of legal moves; every one was forged
from its own subject before being catalogued. A sketch may propose a sequence **derived from
its subject**, written in the bank's terms: forged name · section order · the principle that
decides that order · what it drops from the canon · what subject it suits. Off-bank earns
neither credit nor penalty, and the challenger is never told which sketches are off-bank.

### 3. Judge comparatively — blind, fresh context

Invoke `challenger`, fresh-context and blind, fed **only** the three sketches — never your
preference, never which are off-bank. The question is fit and reach, never taste:

> For each direction, name what this subject must supply for it to hold up — an ordered
> workflow with a surface behind each stage, countable sets of real output, one object worth
> showing twice, copy short enough that silence reads as emphasis — and say whether this brief
> supplies it. A direction whose precondition the brief cannot meet is out. Among the
> survivors, pick the one whose principle keeps deciding things past the first screen: which
> sections it forces into existence, which it forbids, what it lets this page say that the
> other two could not. Name the pick and give that reason in one paragraph.

A verdict that praises without naming what the principle decides downstream has not answered.

### 4. Lock the winner

The winner's **hero treatment + body sequence** become Step 4's pick with its principle line.
Where in play, its tone becomes the Gate 0 Tone artefact, its palette family seeds Step 3,
its signature idea seeds Step 7. Report which sketch won and the challenger's reason, quoted.

### 5. Salvage one idea from a losing sketch

Name **one** idea from a losing sketch and where it lands in the winner, or state there is
none and why — one line either way. Silence is not acceptable.

### Fallback — `spawn_agent`/`Agent` unavailable (already at nesting depth 5)

Skip the fan-out, make the direct single-fiat pick Gate 0 requires (tone where it applies,
plus the Step 4 pair), and mark the report "direction not explored / single-fiat —
spawn_agent unavailable at depth 5." The reference study (Step 2) still runs.

## Steps 3-8

3. **Source tokens from the studied references.** Type scale, spacing rhythm, radius scale,
   shadow and hairline values come from the `styles.css` of the 2-3 references studied in
   Step 2a; the typeface from them or `typography-pairs.md`. Only the hues are re-tinted to
   the subject, through `design-system/references/oklch-system.md`
   (`sector-palettes.md` is an optional pointer). For PAGE scope, `design-system.md` tokens
   win where both exist. Every token is traceable to a `styles.css` line or to that
   re-tint — no ad hoc hex/rem value.

4. **Record the macrostructure — two picks, or the plan is incomplete.** One line:

   **"Macrostructure: {hero treatment} + {body sequence} — principle applied here: {one line}"**

   - When the Exploration Gate ran, this pair is the winner's; write it, do not re-decide it.
   - When it did not (depth-5 fallback), decide it here from the reference study
     (`../macrostructure-bank.md` / `../body-sequence-bank.md` are optional pointers).
   - The principle line restates the sequence's principle in **this subject's** terms; an
     off-bank sequence is legitimate on the terms of §Exploration Gate 2.
   - A hero without a body sequence is incomplete; never default to the canonical order.
   - The centered-hero + 3-column icon-card grid is **forbidden** in both halves; the
     canonical body order only on `../body-sequence-bank.md` rule 2 / entry 5 terms.

5. **Build hero-first, with a visual check at each step.** Never write the whole page as
   bare HTML and style it afterwards.
   - Build the first screen completely first: CSS linked, real image or drawn object in
     place, fonts loaded. Capture it at 1440 and set it side by side with the first-screen
     capture of the closest studied reference; fix it until it holds at that level.
   - Then add the body section by section; capture after each section and compare against
     the reference before the next one.

   For each section, pull the component pattern from
   `../../../design-web/references/cards-guide.md`, `buttons-guide.md`,
   `component-composition-ref.md`. At most ONE device from
   `../../../design-web/references/premium-patterns/PATTERNS.md` per section, and at most two
   per page, on two non-adjacent sections of different layout families
   (`../../../design-web/references/layout-discipline.md` §5). **Never combine prompts** —
   those files give section decoration, never page structure. Each component maps to a
   section's actual content need from the brief.

6. **Verify numeric constraints.** Check the output against every rule in
   `../../../design-web/references/layout-discipline.md` (hero hard numbers, eyebrow cap,
   zigzag cap, bento N=N, section-repetition ban, CTA discipline, measure floor,
   focal-block floor register-conditional) — mechanically, against the rendered markup. Log
   pass/fail per rule in the report.

7. **Write the body.** Every section's copy conforms to the register loaded in step 1 and to
   `../register/copy.md`, with a one-line justification tying it to the brief/signature
   element — never filler copy dropped into a component shell. No line describes the
   page's images or site (« Les images… ») or tags the product example/fictif;
   CTA = start it.

8. **Apply motion** in this draft: scroll reveals and hover states, plus one subject motion
   in `brand` (`product` stays discreet). `transform`/`opacity`, exp-out `cubic-bezier`,
   `prefers-reduced-motion` per the Non-Negotiable Floor in `design-method/SKILL.md`.

### Report template

```markdown
## Generate move — report

**Scope:** FULL | PAGE
**Register loaded:** register/brand.md | register/product.md

### Step 2 — Taste sourced (2a references first — mandatory, then 2b sector register)
- 2a references studied (2-3, before any sketch): {refs-design/{folder}/index.html} — opened + scrolled: yes; index.html + styles.css read: yes — taken: {techniques → where on this page}
- 2a reference-study notes: {path to design-process/reference-study.md}
- 2a tokens-* sections cited (min. 2) after README: {tokens-{name}.md #{section}} — gave: {procedure/measured value}
- 2b sector sites (2 for FULL / 1 for PAGE / 0 if the register is already locked in writing): {URL} — screenshot: yes/no
- Extracted (palette / typography / radius / depth / craft — never structure, spacing, or section flow): {traits} from {source}
- 2c Reference bar (Gate 0 artefact 3, quality floor only, never a design source): krazmail.app + fiduplex.ch (stored captures) + {owner-named, if any}
- 2d Never-do rules that apply to this surface (`references/never-do.md`, read in its own call): {N#: one-line plan each}

### Exploration Gate (omit only for COMPONENT scope — state which axes were in play)
- Ran: yes/no (no → why: COMPONENT scope | spawn_agent/Agent unavailable at depth 5)
- Axes in play: {full | reduced: hero + body sequence (+ unit of progression)}
- Sketch 1: body sequence {name, bank entry or off-bank} — order: {…} — principle for THIS
  subject: {one line} / hero: {treatment} / builds on: {studied techniques} / {other axes in play}
- Sketch 2: {same fields}
- Sketch 3: {same fields}
- Three sequences distinct on their PRINCIPLE: yes/no (no → which pair collided, which re-fanned)
- Challenger pick: sketch {N} — reason, quoted: "{the challenger's own sentence}"
- Salvaged from a losing sketch: {one idea + where it lands} | none, because {reason}
- Locked from the winner: hero + body sequence → step 4 | tone → Gate 0 (if in play)
  | palette family → step 3 (if in play) | signature idea → step 7 (if in play)

### Step 3 — Tokens sourced
- Type scale / spacing rhythm / radius / shadow / hairline: {values} ← {folder}/styles.css
- Hues: {values} ← re-tinted to the subject via oklch-system.md | design-system.md (PAGE)
- Typeface: {display}/{body} ← studied reference {folder} | typography-pairs.md #{pair}

### Step 4 — Macrostructure (BOTH halves)
- Hero treatment: {name} ← macrostructure-bank.md | exploration winner
- Body sequence: {name} ← body-sequence-bank.md | off-bank (forged) | exploration winner
- Principle applied here: {one line, in THIS brief's terms}
- If off-bank: order / principle / what it drops from the canon / what subject it suits
- Deliberate exception (centered hero / icon-card grid / untreated canon order)? yes/no + reason

### Step 4 bis — What is on screen, counted (Gate 0 artefact 4)
- Per section: {section} → {images / videos / mockups / drawn interfaces / charts / tables / full-bleed colour fields / display-scale type objects}
- Total entries vs sections: {n} / {n}
- Screen-holding floor (`design-method/SKILL.md`): DENSITY {n} · VARIANCE {n} · assets {yes/none} → clear | triggered
- If triggered: raise density | manufacture the matter | lower the variance — and what changed

### Step 5 — Hero-first build + components
- First screen at 1440 vs {folder} first screen: {capture paths} — holds: yes/no
- After each section: {section} → {capture path} vs {folder}
- Section {name}: {component pattern} ← cards-guide.md/buttons-guide.md/component-composition-ref.md/premium-patterns/{folder}/description.md

### Step 6 — Layout-discipline check (mechanical, per rule)
| Rule | Pass/Fail | Note |
|------|-----------|------|
| Hero hard numbers | | |
| Eyebrow restraint | | |
| Zigzag cap | | |
| Bento N=N | | |
| Section-repetition ban | | |
| CTA discipline | | |
| Measure floor | | |
| Focal-block floor (brand only) | | |

### Step 7 — Body conformance
- Section {name}: justification (brief/signature tie-in) — copy source: register/copy.md #{ref}

### Step 8 — Motion
- Properties: transform/opacity only? yes/no
- Easing: {cubic-bezier} — exp-out family? yes/no
- prefers-reduced-motion respected: yes/no

### Deviations / gaps
- {anything skipped, exempted, or not yet resolved, with the reason}
```
