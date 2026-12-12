---
name: design-method
description: "Use when starting any design task — resolves register, studies the reference templates, sets the 3 dials, locks Gate 0, and routes to the right move and target skill."
---

> **How to read this file (Codex truncates one tool output at ~10k tokens).** Read it in two calls, each reading only this file — never inside a batched script (`Promise.allSettled`, several `exec_command` in one call), never in a multi-file `cat`, never with a `max_output_tokens` lowered below the range: (1) `sed -n '1,/^## Design guidance/p' SKILL.md`, (2) `sed -n '/^## Design guidance/,$p' SKILL.md`. Any output marked truncated → re-read the missing range before acting.

<objective>
The core design method and entry point for any design task: resolves the Register (brand vs product), has the fifteen reference templates opened and studied before anything is sketched, states the Design Read one-liner and sets the 3 numeric dials (DESIGN_VARIANCE, VISUAL_DENSITY, MOTION_INTENSITY) against the studied references, enforces the Gate 0 brief lock before any HTML/CSS/tokens are touched, applies the Absolute bans, runs the 2-level AI-slop test, and routes to the matching move (generate, critique, audit, bolder, quieter, distill, harden, polish, redesign) and its target skill.

Read this first — before `design-system`, any `register/*.md` file, or any `moves/*.md` file. This skill owns the gate and the routing table, not the move procedures themselves.
</objective>

<!-- Grounding: grounding-corpus.md §A (impeccable anatomy — thin router, Register, dials, Absolute bans, 2-level slop test), §G (root-cause fix: template reproduction demoted, register-first), §H (kept anchors: Gate 0, Signature Dominance, Focal-Block Floor, Competitor Lift Test, MOTION_INTENSITY). -->

# Design Method — The Core

This is the one place the design pipeline is defined. The agent (`agents/design-expert.toml`)
always loads this file before dispatching to a move; every `references/register/*.md` and
`references/moves/*.md` file assumes you've read this first and references it instead of
restating it — if a rule elsewhere contradicts this file, this file wins.

## Setup

How this core gets loaded, every time, no exceptions:

1. Read this file once per task — not once per move. Skip the re-read for a later move in
   the same task if neither the Register nor the codebase changed.
2. **Read `../design-system/SKILL.md`** — always, unconditionally, before anything else
   below. Thin pointer file, cheap to reload, and the harness's phase-1 trigger, so it runs
   even on a task needing no new token. Existing `design-system.md` tokens still win over
   its defaults once resolved.
3. Resolve **Register** (below). `brand` + `generate`/`redesign` (any marketing site) →
   **MUST read `../taste-first/SKILL.md` in full, own call, now**: it is the lane.
4. **Run the Reference study** (below) when the move builds or rebuilds a page or screen —
   before the dials, any sketch, palette or structure decision.
5. Write the **Design Read + 3 dials** one-liner, dials set against the studied references.
6. Pass **Gate 0 — Brief Lock** (below) before touching any HTML/CSS/tokens.
7. Read the ONE matched `references/moves/<move>.md` from the Routing table, never a skim
   of several. The move file owns the how; this file owns the gate and the pointer.
8. If the move builds or touches code, read the matching
   `references/register/{brand,product}.md` floors too, once.
9. **MUST read `references/never-do.md`** (short, own call) after Gate 0 and before the
   first line of HTML/CSS/tokens, in every lane including `taste-first`; copy the rule
   numbers that apply into the plan. `design-review` re-checks the same list before done.

## Register

Resolve **before anything else downstream** — brand vs product gates every floor (Signature
Dominance, Focal-Block Floor, tone bounds, motion budget, dial presets). Never default
silently.

- **brand** — one dominant, expressive message: marketing site, launch page, identity.
- **product** — dense, predictable, motion stays discreet: dashboard, SaaS tool, utility
  screen.

**Priority order (fixed, first match wins):**
1. The owner states it explicitly.
2. An existing `design-system.md`/`PRODUCT.md` already classifies it.
3. Inferable from the concrete surface (dashboard/settings/internal tool → `product`;
   landing/marketing/campaign/identity → `brand`). A public single-purpose tool (checker,
   converter, lookup) is `product` with its dominant primary action kept
   (`references/register/product.md` §5).
4. Still unclear → ask **ONE** question. Never guess past this point.

Once resolved, load `references/register/brand.md` or `references/register/product.md` —
each carries the floors, tone bounds and motion budget for that lane. For copy/microcopy
tone, load `references/register/copy.md` (any move touching user-facing text, plus
`ux-copy`).

## Reference study — the templates first, before any sketch or structure decision

The fifteen reference pages under `../design-web/references/refs-design/*-recode/` are
owner-accepted HTML templates. They set the level; they are opened and studied **before**
the dials, the direction sketches, the palette or the structure are decided — in every move
that builds or rebuilds a page or screen (`generate`, `redesign`), both registers, and the
`taste-first` lane. Refinement moves skip it.

1. **Pick the 2-3 nearest yourself**, for this subject, from what already describes them:
   `refs-design/README.md` and each candidate's `design-system.md` (register, tone,
   `Dials:` line, `Macrostructure:` line). Nearest means what the subject has to show
   (photographs, product interface, objects, data) and the ground and tone it needs — never
   resemblance of sector label.
2. **Open each one, then read its code.** Open `{reference}-recode/index.html` in a browser
   (`file://`, no server) and scroll it to the bottom; then read its `index.html` and
   `styles.css`. Study how the hero is composed, how its objects are built (drawn windows,
   photographic cards, device chassis), how many sections run and the content block each
   carries, the radius scale, the finish (shadows, hairlines, masks, glow), and what moves
   (scroll reveal, hover, one subject motion).
3. **Write 3-5 lines** in `design-process/reference-study.md` at the deliverable root (and
   in the plan): per reference, which techniques you take and where they land, then the
   depth your page matches (section count, content blocks, motion), never the sequence.
4. **Then read `refs-design/README.md` and the `tokens-*.md` of the studied references**
   with the Read tool, for the measured values of the techniques you chose — three files on
   a FULL run (the harness corpus gate credits README + 3 `tokens-*.md`), two on PAGE —
   and cite at least two sections (Gate 0 artefact 3).

**Radius and type scale.** Take the radius from the studied `styles.css`, never sharper:
a warm, local or craft subject takes pill buttons and cards of 16px or more; 4-8px cards
suit strict technical subjects. Take their type ratios, capped by never-do N8 (an h2 above
40px, or the italic/accent split of stash, dispatch or parley, hero included, is theirs,
never yours).

**Typeface.** A typeface shipped by a studied reference may be used, unless it is on the
hard-forbidden tier of `../design-system/references/forbidden-fonts.md`: `Inter` is never
allowed (the harness check on `design-system.md`, `../design-system/SKILL.md`, requirement
4, refuses it). If a studied reference ships Inter, pick a non-banned grotesk instead.

**Inspire, never copy.** No reference file, section order or composition is copied; build
your own page at the level studied. The Lookalike Test
(`design-web/references/design-inspiration.md`) and generate Step 2 stand. The two banks
are optional pointers only.

## Design Read + the 3 dials

Before any palette/font/layout choice, state one line:

```
Design Read: {page kind} for {audience}; vibe = {2-4 adjectives}; assets = {existing brand assets or "none"}; constraints = {quiet constraints or "none"}.
```

Then set the 3 numeric dials it implies — **contractual inputs** for every step after this
one, not decoration:

| Dial | 1 | 10 |
|------|---|----|
| `DESIGN_VARIANCE` | rigid, symmetrical, conventional | highly art-directed, asymmetric |
| `VISUAL_DENSITY` | airy, gallery-like, calm | packed, information-dense |
| `MOTION_INTENSITY` | static / near-still | cinematic, scroll-driven |

Preset-by-use-case table, partial-brief fallbacks and `MOTION_INTENSITY` bands (calm <4 /
expressive 4–7 / cinematic >7) live in `../design-system/references/design-read-dials.md`
— don't restate them here. The brief always overrides any default; an unresolvable dial
uses the documented fallback and says so in the Design Read line, never a silent guess.

### What each number means — anchored on the references you studied

Poles alone are unusable: nobody knows what a 7 looks like, so an unanchored dial drifts
to the middle, where every generated page already lives. The anchors already exist: each of
the fifteen references states its own triple on the `Dials:` line near the top of
`../design-web/references/refs-design/{reference}-recode/design-system.md`, and its
`index.html` shows what that triple looks like on screen. Set yours against the 2-3
references from §Reference study — say which one your page sits nearer and where it departs.
Those numbers describe a kind of page, never a score: all fifteen were accepted.

What the fifteen triples establish, read across their `Dials:` lines:

- **No page is high on all three axes**; every one gives something up. A brief at 8/8/8 has
  made a wish, not a choice.
- **7 is the ceiling on disk** for variance and motion: nothing above it has a precedent, so
  a higher number is a promise with no anchor — say so in the plan.
- **No page carries a 5 on more than one axis.**
- **Density never says how much matter there is.** The two pages at density 2 still put
  dozens of images or full-bleed media on screen; look at their render before copying the
  number. A density value says how much scroll a quantity of matter is spread over.

#### The screen-holding floor — checked at Gate 0, not after the build

Three facts together leave the reader with nothing to look at: `VISUAL_DENSITY` ≤ 3, **and**
`DESIGN_VARIANCE` ≥ 6, **and** no visual asset available (no photography, video, product UI,
data, map, document or object). High variance drops the canonical furniture, low density
spreads what remains, and nothing fills what they cleared. No reference page is built that way.

The check is **countable, and it runs before code**. List what will physically be on screen,
block by block: every image, video, mockup, drawn interface, chart, table, full-bleed colour
field, and every type object large enough to be a composition in itself. **A decorative
visual does not count:** a map, chart, table or illustration enters the list only if it
carries the subject or the user's data *in the state being counted* (pre-use and result
are counted separately); one that is empty before use or duplicates data shown elsewhere
counts zero (`references/never-do.md` N3). If that list holds fewer than one entry per
planned section, one of three things changes, and the plan says which:

1. **Raise the density** — bring back the furniture the variance dropped, and *treat* it
   (per-section padding rhythm, a rule crossing section boundaries).
2. **Manufacture the matter.** Drawn matter counts (interfaces built in markup, a gradient
   band carrying one display line) — the studied references show how. When the brief
   supplies usable photography, drawing instead refuses what the subject has: use the
   photographs and draw around them; where it supplies none, a free-stock image is reachable
   before a drawing (`design-web/references/photos-images.md`, enforced at
   `design-review/references/pre-flight-checklist.md` check 15). Carrying both is stronger:
   the photograph carries matter and light, the drawing carries structure and measure (a
   plan, a section, a scale) — a drawing that says what the photograph cannot, never a
   pictogram parked beside it.
3. **Lower the variance** — a canonical skeleton at least arrives with its own blocks.

Never ship the triple and let body copy carry three screens. Type at scale *is* matter only
when it is the declared signature, treated as an object and repeated; type at body scale over
an empty band is a page that failed to get made.

### Setting a dial is a decision, not a field

Each dial is argued from the subject in the same breath as the register and the tone,
appended to the Design Read line:

```
Dials: DESIGN_VARIANCE n · VISUAL_DENSITY n · MOTION_INTENSITY n — because {what in the subject demands it}.
```

A law firm at `DESIGN_VARIANCE 8` owes exactly the sentence a fashion label at 3 owes.
Neither number is wrong; an unargued one always is.

**A low value is not a low score.** What separates a chosen low value from a timid one is
that it is executed to the end — one device carried through every edge, one capability given
the whole screen. A low value assumed and carried through beats a high value claimed and not
delivered, every time.

**The middle is suspect.** Three 5s across three axes is the signature of a decision not
made. If two or more dials land at 5, the plan says in one line why the middle is the answer
here, or moves one of them — a silent 5/5/5 is the failure this rule exists to catch.

**A high value commits you to producing something.** The number is a promise the deliverable
has to keep:

- `DESIGN_VARIANCE` ≥ 7 obliges a macrostructure that visibly departs from the canon **and**
  a signature procedure derived from the subject, applied more than once. Without both, high
  variance is novelty, not direction.
- `VISUAL_DENSITY` ≥ 7 obliges a counted inventory of what is on screen **and** two spacing
  regimes — dense inside blocks, airy between them. Density without the second regime is
  noise.
- `VISUAL_DENSITY` ≤ 3 obliges **the same counted inventory**, for the opposite reason: it
  has to show that something still holds each screen (*The screen-holding floor* above).
- `MOTION_INTENSITY` ≥ 6 obliges a documented motion system: the material list, the duration
  set, the curve set, and entrances differentiated by role rather than one blanket reveal.
  Above 7, add a named scroll mechanism and its `prefers-reduced-motion` path.

If the deliverable does not carry the obligation, **lower the dial in the plan rather than
ship the number** — a claimed 8 that the page does not hold is the more expensive
mistake, because every downstream move inherits it.

The macrostructure pick and `DESIGN_VARIANCE` must agree. A canonical skeleton is a 3; a
rebuilt-but-legible one a 5; dropped sections and a bespoke order a 7. A plan naming the
canonical skeleton next to `DESIGN_VARIANCE 8` has one of the two wrong — resolve it before
Gate 0, not while coding.

## Gate 0 — Brief Lock

Before routing to any target skill — before writing or modifying a single line of
HTML/CSS/tokens — six artefacts must exist **in writing**, not just in your head.
**"The brief", here and in every skill, is the owner's words verbatim plus facts drawn
from them.** Unless the owner asks, never accept (even mid-run or in a judge prompt) an
FAQ, an example label, or prices, hours, address dropped, deferred ("ask us") or shown
as "not published".

0. **Register** — resolved above, stated explicitly (not defaulted).
1. **Tone** committed to ONE extreme — not an adjective that could also describe three
   competitors. Where it comes from depends on whether tone is one of the axes the
   Exploration Gate put in play:

   - **Explored** — the gate fans out 3 divergent, text-only direction sketches judged
     blind and comparatively by `challenger`, and the winner's tone becomes
     this artefact. The gate runs **after the Reference study** (generate Step 2), wherever
     that move has a page body to decide.
   - **Not explored** — either no gate ran, or it ran on a reduced axis list because tone
     was already arbitrated in writing. Tone is then stated directly: `generate` derives it
     from the brief, refinement moves inherit it from the existing surface and name it.
     Inheriting is not skipping — an inherited tone left unstated fails this gate exactly
     like a missing one.

   Which case applies, the axes in play and the mechanics: `references/moves/generate.md`
   §Exploration Gate, never restated here. Fallback when the gate was due:
   `spawn_agent`/`Agent` unavailable at depth 5 → the direct single pick, the report marked
   "direction not explored / single-fiat". Never a silent one.
2. **Signature element** (brand register) or **primary task** (product register) named in
   one sentence.
3. **The references studied, then read** — in that order, and both halves are required:

   - **the 2-3 references of §Reference study opened in a browser, scrolled through, and
     their `index.html` + `styles.css` read**, named in the plan as
     `{reference}-recode/index.html`, with the 3-5 lines of what each gave
     (`design-process/reference-study.md`);
   - `design-web/references/refs-design/README.md` plus at least two `tokens-*.md`
     sections, cited by reference and section name.

   This is the evidence artefact, per `design-web/references/design-inspiration.md`.
   **Sections cited with no page opened does not satisfy it.** Measured values let you
   reproduce a procedure, never choose one (`refs-design/README.md` §*Look before you
   read*). A sector URL or a supplied screenshot is an addition, never a substitute.

   **Plus the reference bar, every register and lane** (krazmail.app + fiduplex.ch, plus
   any owner-named): a quality floor, never a design source; canonical in
   `references/never-do.md` §The reference bar.

4. **What will be on screen, counted** — one list, block by block, of the images, videos,
   mockups, drawn interfaces, charts, tables, full-bleed colour fields and display-scale
   type objects the page will actually carry. Required unconditionally, and decisive
   whenever `VISUAL_DENSITY` ≤ 3 or `DESIGN_VARIANCE` ≥ 6: see *The screen-holding floor*
   above for what to do when the count comes up short. Each section also names the content
   block the subject owns (prices, hours and address, booking, product in use): a fact the
   brief lacks is drafted plausible and marked `<!-- mock -->` in HTML only,
   never dropped; only claims (stats, clients, quotes) need a source.
5. **Structure named, both halves** — one line in the plan:

   ```
   Macrostructure: {hero treatment} + {body sequence}
   ```

   Both are your own, built at the level of the studied references;
   `references/macrostructure-bank.md` and `references/body-sequence-bank.md` are optional
   pointers for naming them. Naming one without the other fails this gate. The body, not
   the hero, is the documented failure mode (`references/register/brand.md` intro): an
   unnamed body sequence is a missing artefact, not a detail to settle while coding.

   Restate the sequence's ordering principle in the brief's own terms, not the bank's
   label: "four chambers, one image transformation each" is a body sequence, "alternating"
   is a word. And the pick has to agree with `DESIGN_VARIANCE` (see the dial section
   above) — a canonical skeleton and a variance of 8 cannot both be true.

   Where the Exploration Gate ran, this pair is **its output, not a fresh pick**: the
   winning sketch's hero treatment + body sequence, carried forward with its principle
   line. Where no gate ran, decide both here from the reference study.

This is a **present/absent check on six named artefacts** — structural, not a taste
judgment. One missing ⇒ **generation or modification is forbidden** until it exists.
Mechanics of artefacts 1–2 live in `references/moves/generate.md`.

## Design guidance

Dense and general, applying whichever move is running — taste rules specific to one move
live in that move's file.

### Absolute bans

Match-and-refuse, unconditional across both registers — not a statistical reflex to weigh,
a hard stop. If you're about to write any of these, rewrite the element with a different
structure, never a variation on the same idea.

- **Side-stripe borders** — `border-left`/`border-right` >1px as a colored accent on cards,
  list items, callouts, or alerts. Rewrite with full borders, background tints, leading
  numbers/icons, or nothing.
- **Gradient text** — `background-clip: text` combined with a gradient background.
  Decorative, never meaningful. Single solid color; emphasis via weight or size.
- **Glassmorphism as default** — blurs/glass cards used decoratively rather than rare and
  purposeful, or nothing.
- **The hero-metric template** — big number, small label, supporting stats, gradient
  accent. SaaS cliché; see `register/brand.md` §2 "Ribbon 4-stats" furniture for the fix.
- **Identical card grids** — same-sized cards, icon + heading + text, repeated endlessly.
- **Modal as first thought** — modals are usually laziness. Exhaust inline/progressive
  alternatives first.
- **Em dash in copy** — commas, colons, semicolons, periods, or parentheses instead. Also
  not `--`.
- **The AI-slop signature triad** — defined here and canonical here; every other file in
  the pipeline points back to this bullet instead of restating it. Three tells that each
  pass on their own and together fingerprint the page:
  1. a **Tailwind blue/indigo primary or accent**, hue range 200–290°;
  2. **Inter as the primary typeface**;
  3. **`rounded-2xl` as the default radius**.

  That palette/font/radius combination is shared by **~83% of sampled AI-generated pages**
  (grounding: sailop ai-slop research). The figure belongs to this triad and to nothing
  else — never quote it for another ban, another detector, or a general anti-slop claim.

  Any two legs are survivable; the third is what makes the page identifiable. So if brand
  guidelines already fix 2 of the 3, the third MUST change — another hue, another radius,
  or another typeface (reflex-reject list and alternatives:
  `design-system/references/forbidden-fonts.md`). Inter stays banned even when a studied
  reference (§Reference study) ships it — `fora-recode` and `umbrel-recode` do: take a
  non-banned grotesk and keep the rest of their specific reading.

Deterministic grep companions for the structural ones (side-stripe, identical grids,
nested cards, icon-bento): `design-review/references/anti-ai-slop-audit.md`.

### The AI-slop test — 2 levels

If someone could look at this interface and say "AI made that" without doubt, it's failed.
Run at **two altitudes** — the second catches what the first misses. Cross-register
failures are the Absolute bans above; register-specific failures live in each
`register/*.md`.

**First-order — category reflex.** If someone could guess the theme + palette from the
category alone, it's the first training-data reflex:

1. **Cream #F4F1EA + a contrasted serif + terracotta accent** — the default "editorial
   SaaS" look.
2. **Near-black background + one acid accent color** — the default "dark developer tool"
   look.
3. **Broadsheet hairlines, zero border-radius, black/white only** — the default "premium
   minimal" look.
4. **Glassmorphism + `rounded-2xl` used globally** — the default "2026 AI app" look,
   applied everywhere instead of gated (`design-motion` gates it deliberately).
5. **Generic icon-bento** — every cell centered text over a round colored-icon badge, zero
   image/gradient/pattern variation between cells.

Rework the Design Read's vibe words and the color strategy (`design-system` §Color
strategy) until the answer isn't obvious from the category — "observability → dark blue",
"healthcare → white + teal", "finance → navy + gold", "crypto → neon on black" are all this
tier. Purple-on-white gradients are banned outright regardless of tier — the single most
common tell.

**Second-order — category-plus-anti-reference trap.** The first reflex was avoided, but if
someone could still guess the aesthetic *family* from category-plus-anti-references — "AI
workflow tool that's not SaaS-cream → editorial-typographic", "fintech that's not
navy-and-gold → terminal-native dark mode" — it's the trap one tier deeper. Rework until
neither answer is obvious. Register-specific reflex-reject aesthetic lanes:
`register/brand.md` and `register/product.md`.

Deterministic grep detectors cover the first-order clusters plus the Absolute bans; the
second-order trap is judgment, checked at the challenger gate
(`design-review/references/review-procedure.md`), not grep-lintable.

### Macrostructure variety — hero AND body

Centered hero + 3-column icon-card grid is forbidden as a default skeleton. Before any plan
is finalized, name **two** decisions: a hero treatment (first screen only) and a body
sequence (everything after it, with its ordering principle restated in the brief's own
terms) — your own, at the studied references' level; the two banks are optional pointers. A plan carrying
only a hero treatment has improvised the scroll — the body is the documented failure mode.

Following the canon is a legitimate pick when it is treated (`body-sequence-bank.md` rule 2,
entry 5); departing from it is equally legitimate. What is never legitimate is **not
choosing** — the skeleton that arrived by default is the one that reads as generated.

Let each pick follow the subject, not habit: a treatment or a sequence reused by reflex
across briefs becomes its own template, whichever one it is. A pick used on two consecutive
briefs has to be argued from the second subject or replaced — the fact that it worked once
is not an argument.

### Non-negotiable floor

Every deliverable, any tone, register, target or move, has: responsive behavior across
its breakpoints/size classes, the mobile header on **one row** like all fifteen refs,
never links wrapped under the logo: what does not fit (links, a 2nd action) moves into
one `<details>` menu, never dropped; visible `:focus-visible` on every interactive
element; `prefers-reduced-motion` respected wherever motion is added.

### Generation approach

Generate HTML/CSS directly — the default and primary path, following the same method as
Anthropic's official `frontend-design` skill (commit to a point of view, avoid templated
defaults, verify with tools not vibes) — for plain static HTML pages. **On a web stack
(Vite, Next.js, Astro, TanStack Start), marketing sites included, and every web-app
frontend, shadcn/ui components + Lucide icons are required**, the identity coming from
customizing shadcn (tokens, variants, composition, blocks), never from distorting it
(`design-web/SKILL.md` §Component kit and icons; never-do N19). Gemini Design MCP and Magic (21st.dev) are optional conveniences, never a
requirement; direct generation is always their fallback.
Mobile targets (`design-ios`, `design-android`) never generate SwiftUI or Compose — they
produce token specs, an HTML device-framed mockup, and a platform handoff spec.

### Frozen taste data — canonical home, read from source, never restated

| Concern | Path |
|---|---|
| Token strategy (color/type/spacing) + `design-system.md` format | `skills/design-system/SKILL.md` |
| Sector palettes | `skills/design-system/references/sector-palettes.md` |
| Typography pairs | `skills/design-system/references/typography-pairs.md` |
| OKLCH color mechanics | `skills/design-system/references/oklch-system.md` |
| Forbidden fonts (canonical) | `skills/design-system/references/forbidden-fonts.md` |
| Buttons | `skills/design-web/references/buttons-guide.md` |
| Cards | `skills/design-web/references/cards-guide.md` |
| Spacing / density | `skills/design-system/references/spacing-density.md` |
| Layout hard rules | `skills/design-web/references/layout-discipline.md` |
| Visual design technique | `skills/design-web/references/ui-visual-design.md` |
| Hero treatments (first screen only) | `skills/design-method/references/macrostructure-bank.md` |
| Body sequences (index of the fifteen references' section orders) | `skills/design-method/references/body-sequence-bank.md` |
| Reference templates (taste source; their `Dials:` lines anchor the 3 dials) — **2-3 opened and their `index.html` + `styles.css` read FIRST (§Reference study), the markdown second** | `skills/design-web/references/refs-design/{reference}-recode/`, then `refs-design/README.md`, then the `tokens-*.md` it indexes |
| Dial presets by use-case, partial-brief fallbacks, `MOTION_INTENSITY` bands | `skills/design-system/references/design-read-dials.md` |
| Premium layout patterns | `skills/design-web/references/premium-patterns/PATTERNS.md` |
| Component composition | `skills/design-web/references/component-composition-ref.md` |
| Taste sourcing order (references first, then 1-2 sector sites for register only) + the canonical Lookalike Test | `skills/design-web/references/design-inspiration.md` (+ `-urls.md`) |
| Never-do list (design + code, N1-N19) + the reference bar (canonical) | `skills/design-method/references/never-do.md` |

## Routing

1. **Read `../design-system/SKILL.md`** (Setup step 2) — first step of routing, not
   optional, not conditional on `design-system.md` already existing.

**Moves** — the one file each dispatches to owns the step-by-step procedure and the report
template; read it, don't reinvent it.

| # | Move | When to use | File |
|---|------|-------------|------|
| 2 | **generate** | Nothing built yet — new page, app screen, component, or mobile mockup | `references/moves/generate.md` |
| 3 | **critique** | UX design review of an existing surface — hierarchy, clarity, emotional resonance | `references/moves/critique.md` |
| 4 | **audit** | Technical quality pass — a11y, contrast, responsive, token adherence | `references/moves/audit.md` |
| 5 | **bolder** | Design reads as timid/generic for its committed tone — commit harder, don't add elements | `references/moves/bolder.md` |
| 6 | **quieter** | Design reads as loud/overloaded — dial back intensity | `references/moves/quieter.md` |
| 7 | **distill** | Design reads as overloaded with elements — strip to essence | `references/moves/distill.md` |
| 8 | **harden** | Error states, i18n, text overflow, edge cases missing | `references/moves/harden.md` |
| 9 | **polish** | Final pass before shipping — design-system alignment, last-mile detail | `references/moves/polish.md` |
| 10 | **redesign** | Total redesign/overhaul of an EXISTING surface — rethink structure/layout/typography/composition from scratch, keep the existing color palette, never copy-paste the old design | `references/moves/redesign.md` |

**Target skill chain** — which skill(s) the matched move (typically `generate`) routes
into next, per platform, once `design-system/SKILL.md` has already been read (step 1):

| Platform | Chain |
|---|---|
| Web (marketing/landing) | `design-web` → `design-motion` → `design-review` |
| Web app (dashboard/SaaS) | `design-webapp` → `design-motion` → `design-review` |
| Apple — iOS, iPadOS, iPhone Duo, macOS, watchOS, tvOS, visionOS | `design-ios` (platform file in its `references/`) → `design-review` |
| Android | `design-android` → `design-review` |
| Copy only | `ux-copy` (any point in the pipeline) |

Scope (FULL / PAGE / COMPONENT / MOBILE — how much sourcing and audit depth a `generate`
run needs) is resolved inside `references/moves/generate.md`, not here.

## Next

Read the matched move file from the Routing table above. Token/contrast mechanics live in
`design-system` (already read at step 1); the final quality gate — deterministic checks +
the challenger gate — lives in `design-review`.
