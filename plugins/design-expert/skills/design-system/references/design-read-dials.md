---
name: design-read-dials
description: "design-system pre-step — infer a Design Read from the brief, then set 3 numeric dials (DESIGN_VARIANCE, VISUAL_DENSITY, MOTION_INTENSITY) that become contractual inputs for every later step."
---

# Design Read + Direction Dials

> Attribution — The Design Read and the qualitative brief-to-direction logic are
> **adapted from Leonxlnx/taste-skill** (`imagegen-frontend-web` brief-to-direction
> mapping; `image-to-code` baseline dials). The `MOTION_INTENSITY` dial and the
> numeric preset table below are a **Fusengine design decision** — the source ships
> single default dials and a *qualitative* mapping, not per-use-case numeric triples.

## Step 0 — Write the Design Read (before any palette or font choice)

Infer, from the brief, and state them explicitly in one "Design Read" line:

- **Page kind** — landing / product / editorial / dashboard / portfolio / store / institutional.
- **Vibe words** — 2-4 adjectives the result must feel like (e.g. "calm, precise, trustworthy").
- **Audience** — who reads this and in what context.
- **Brand assets** — logo, existing palette, fonts, imagery already provided (reuse, don't reinvent).
- **Quiet constraints** — anything implied but unstated (regulated sector, accessibility floor, dark-only, print parity).

Output format:
```
Design Read: {page kind} for {audience}; vibe = {vibe words}; assets = {assets or "none"}; constraints = {constraints or "none"}.
```

The Design Read anchors every downstream choice. The brief always overrides any default.

## The 3 dials (contractual outputs of this step)

Set each on a 1-10 scale. These become **Inputs** of Phases 1+.

| Dial | 1 | 10 | Adapted / Fusengine |
|------|---|----|----|
| `DESIGN_VARIANCE` | rigid, symmetrical, conventional | highly art-directed, asymmetric | Adapted from taste-skill |
| `VISUAL_DENSITY` | airy, gallery-like, calm | packed, information-dense | Adapted from taste-skill |
| `MOTION_INTENSITY` | static / near-still | cinematic, scroll-driven | Fusengine design decision |

`MOTION_INTENSITY` qualitative bands: **calm** (< 4) short reveals and hovers, still shipped (floor on disk 3; all fifteen references ship both) · **expressive** (4-7) scroll reveals + deliberate transitions · **cinematic** (> 7) pinned/scrubbed/parallax storytelling.

## What a notch actually looks like — read this before setting a dial

The 1/10 poles above are the range, not a scale. The fifteen reference templates carry
their measured triples on the `Dials:` line of
`../../design-web/references/refs-design/*/design-system.md`, and their `index.html` shows
what each notch gives on screen. Anchor on the 2-3 you studied
(`../../design-method/SKILL.md` §Reference study and §What each number means — canonical,
not restated here). A low value is not a low score; a high value obliges; and **density
never says how much matter there is** — both pages at DENSITY 2 carry real matter, so look
at their render before copying the number.

**Before setting DENSITY at all, check the screen-holding floor.** `VISUAL_DENSITY` ≤ 3
combined with `DESIGN_VARIANCE` ≥ 6 **and** no visual asset in the brief is not a
direction, it is an empty page: the variance drops the furniture, the density spreads
what is left, and nothing is available to fill what they cleared. The corpus has no such
page. The rule, its countable check and its three ways out are canonical in
`design-method/SKILL.md` §*The screen-holding floor*, not restated here.

## Preset defaults by use-case (Fusengine — override from the Design Read)

Derived from the verified taste-skill brief-to-direction mapping; the numbers are our
coherent defaults, not values quoted from the repo.

**These are a floor for a thin brief, never a target.** The SaaS row reads 4·5·4 where
`harness`, a SaaS landing, ships 4·9·6 — and no row here reaches 9 on any axis, while the
corpus does. Taking a preset as the answer is the mechanism that pulls every output toward
the middle. Start here only when the brief tells you nothing, then argue each dial up or
down from the subject.

Two rows fail the other way: agency 8·4·7 claims a variance **above** anything on disk (the
corpus tops out at variance 7 and motion 7), and luxury 5·3·7 sits at the motion ceiling with
a single anchor (`dispatch`). Claim them only with the obligations `design-method/SKILL.md` attaches to a high
value, and say in the plan that no page in the corpus demonstrates the number.

**The luxury row carries a second, quieter trap: its `VISUAL_DENSITY 3`.** Luxury and
cinematic briefs are the ones most likely to arrive with no photo library — and a `3` taken
from this row on a brief with no assets walks straight into the screen-holding floor above.
The row assumes a page with *few, large* things on it, not a page with *nothing* on it.
Either the matter exists (photography, an object, a document, a drawn surface), or the
density is not a 3 — count first, per Gate 0 artefact 4, and set the dial after.

| Use-case | DESIGN_VARIANCE | VISUAL_DENSITY | MOTION_INTENSITY |
|----------|:---:|:---:|:---:|
| SaaS / product landing | 4 | 5 | 4 |
| Editorial / magazine | 7 | 4 | 5 |
| Public-sector / institutional | 3 | 6 | 3 |
| E-commerce / store | 5 | 6 | 4 |
| Agency / creative / portfolio | 8 | 4 | 7 |
| Luxury / cinematic | 5 | 3 | 7 |

## Partial brief — documented per-dial defaults

When the brief does not let you infer a dial, do **not** guess silently — use the
documented fallback and note it in the Design Read:

- `DESIGN_VARIANCE` → **5** (balanced; neither templated nor loud).
- `VISUAL_DENSITY` → **5** (standard rhythm).
- `MOTION_INTENSITY` → **3** (the floor on disk: short reveals and hovers, never zero).

Then bias each fallback toward the nearest matching preset row if even a rough
use-case is known.

**Two 5s are a signal, not a resting state.** `design-method/SKILL.md` treats a triple
sitting at the middle on more than one axis as a choice not made — legitimate only when
argued in the plan. No page in the corpus carries a 5 on more than one axis. If you have
landed here by fallback rather than by reading the brief, say so in the Design Read and
go back for the one fact that would move a dial: what the subject is *for*, and what it
would be embarrassing for this page to look like.

## Next
These dials feed `design-web` (composition variety, consistency rules) and
the later generation/motion steps. Do not restate them there — read them as Inputs.
