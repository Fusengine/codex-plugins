# Boxiness — run 26 vs owner references (2026-12-09)

Owner verdict on run 26 (verbatim): « Ça fait top Chatgpt très carré 😑 ».

## Method

Home at 1440×900, Playwright, stepwise scroll. Sections = check 19's (`main` children with
≥ 15 words). Per section:

- **framed** — an element 48×32px or larger, narrower than 95% of the viewport, holding at
  least 2 words, with a border on 3+ sides, an outer `box-shadow`, or its own background
  differing from the nearest filled ancestor (`a`, `button`, form fields, `li`, `tr`, `td` and `th` excluded).
  "outer" counts only outermost frames; "all" counts nested ones too.
- **crossing** — an element 48×24px or larger extending more than 8px past its section's top or bottom edge.
- **shaped** — `clip-path`, `mask`, a rotation, or an `svg` ≥ 96px wide.
- **full-bleed img** — an `img`/`video`/`canvas`/background image ≥ 95% of the viewport width and ≥ 200px tall.

## Totals

| Home | sections | sections with a framed box | framed (outer / all) | crossing | shaped | full-bleed img |
|---|---|---|---|---|---|---|
| fiduplex.ch (ref) | 7 | **2** | 4 / 45 | 1 | 1 | 0 |
| krazmail.app (ref) | 9 | **4** | 15 / 33 | 7 | 6 | 1 |
| 26a bakery (La Grigne) | 7 | **6** | 6 / 9 | 0 | 0 | 0 |
| 26b SaaS (Facturo) | 7 | **6** | 8 / 13 | 0 | 2 | 0 |
| 26c ceramics (Argile & Feu) | 7 | **2** | 2 / 3 | 0 | 26 | 0 |

The refs frame at most **half** of their sections (2/7, 4/9), and those sections are dense
(fiduplex hero: 20 nested frames in one stage; krazmail: two 6-key rows). The rest carry
type on the page. 26a and 26b frame 6 of 7 sections, one box each. **None of the three run-26
Homes has an element crossing a section edge**; krazmail has 7.

## Per section

fiduplex: 3, 1, 0, 0, 0, 0, 0 (outer frames) · krazmail: 2, 0, 1, 0, 0, 6, 6, 0, 0 ·
26a: 1, 1, 0, 1, 1, 1, 1 · 26b: 2, 1, 2, 1, 1, 0, 1 · 26c: 1, 1, 0, 0, 0, 0, 0.

## Hypothesis check — our floor rewarded boxes

Check 19's "drawn" counted `box-shadow` and radius + fill/border. Re-run without them:
fiduplex 2 → 2, krazmail 8 → 7, 26a 4, 26b 6, 26c 7 — **the floor of 2 still holds on
both refs**, so shadow/radius were not needed to calibrate it, but they let a plain card
count as drawn. Confirmed: removed.

Lines that pushed boxes (grep of the plugin + Sol interview, `a27` below):

- `design-web/SKILL.md` step 4 — "A raised surface casts a shadow scaled to its size".
- `premium-patterns/PATTERNS.md` — card fix "Any ONE of border, tint, elevation, image".
- `taste-first/references/generation-method.md` — "Allowed instead: cards where each carries distinct content…".
- `layout-discipline.md` — lists > 5 → "card grid".
- `design-web/references/design-patterns.md` — Standard / Interactive / Feature Card snippets (rounded, border, shadow).
- `design-web/SKILL.md` step 6, `moves/generate.md` step 5, `design-method/SKILL.md` table —
  "for each section, pull the component pattern from cards-guide.md".
- `design-method/SKILL.md` side-stripe ban — "Rewrite with full borders, background tints".
- `taste-first/SKILL.md` — "quote cards and audience cards are content".

## Fix (2.1.74 source)

- Check 19: "drawn" no longer counts shadow or rounded fill/border; new `boxed` count;
  Home FAIL when more than half the sections hold a framed box (refs 2/7, 4/9).
  Result: fiduplex PASS, krazmail PASS, 26a FAIL (6/7), 26b FAIL (6/7), 26c PASS (2/7).
- Challenger holes closed: cards built as `a` / `li` count when ≥ 64px tall (buttons and
  short links do not); a fully transparent shadow layer (`0 0 #0000`, Tailwind rings) does
  not. Probe page (3 card sections in `a`/`li`, 1 ghost-shadow block): boxed 3, ghost 0.
- Also deleted: Standard/Feature Card snippets (`design-motion/references/patterns-cards.md`),
  KPI card bento (`ui-visual-design.md`), "bento" in design-web step 4.
- Every pusher above deleted or rewritten; judge prompt AI tells names "framed boxes on
  over half the sections"; taste-first: an object that boxes the section's text is a container.

## Sol interview (verbatim, codex exec -s read-only, 2026-12-09)

**1. Why it came out square:** We treated "give each section an object" as "give each section a container." The bakery's batch sheet, Facturo's invoice, and Argile & Feu's kiln tablet each made sense once; we kept using the same framing move for product categories, dates, practical info, and calls to action. Tilting a sheet or clipping a corner changed the object inside the section, not how one section met the next. KrazMail's light spills across the hero into the provider strip, and FiduPleX sets its timeline copy directly on the page. **Which rule told us to keep boxing things? None.** That was our default; the captures and review notes show the pattern, not which sentence prompted each decision.

**2.** Object became container: `agents/design-expert.toml:177` "each section is a designed object"; `:194` "short, inside the objects"; `taste-first/SKILL.md:131` examples. Once a card was picked, the guidance made the frame easy to justify: `generation-method.md:118` "Allowed instead: cards where each carries distinct content"; `PATTERNS.md:183` "Any ONE of border, tint, elevation, image"; `design-web/SKILL.md:78` "A raised surface casts a shadow scaled to its size." Check 19 let a box count as drawn: `pre-flight-checklist.md:569` "a photo-free box … with its own gradient, shadow, rounded fill or border…"; `:519` "a shadow on a list passes it." The visual rules said the opposite: `taste-first/SKILL.md:136` "boxed prose, equal bordered grids … are never objects"; judge prompt: "triplets of bordered boxes".

**3. One section without a box:**
- La Grigne — Le comptoir: the three product families as staggered lines directly on the cream page, a cutout sourdough loaf breaking the edge into *Le levain*.
- Facturo — L'échéance: "12 mai" and "26 mai" directly on the lavender field, joined by a thin line marked "14 jours", "840 € à régler" under the due date.
- Argile & Feu — L'atelier: one irregular clay ribbon (thumb-marked → dry → fired) crossing into *Lire les formes*, stage names beside it, instead of three tinted panels.
