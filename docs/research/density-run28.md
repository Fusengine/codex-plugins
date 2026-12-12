# Content density — run 28 vs owner references (2026-12-09)

Run 28 (2.1.74): all three Homes `Premium: no`; anti-box worked (boxed 1 / 3 / 0 of 7).
Coordinator reading: the common gap is now thin content (few words, no real offer or
practical facts), flat clip-art vectors, and centred-column safe layouts (28a, 28b).

## Method

Home at 1440×900, Playwright, stepwise scroll; sections as check 19 (`main` children with
≥ 15 words). Words = tokens holding a letter or digit. Real-content items by regex on each
section's text: prices (`€`, `CHF`, `$` next to a number), times (`7:10`, `18 h`), dates
(numeric, day + month, weekday names), and every number. No regex finds people or offers,
so those were checked by eye on the captures.

## Totals

| Home | height | words in main | words / section (median, min-max) | prices | times | dates | numbers |
|---|---|---|---|---|---|---|---|
| fiduplex (ref) | 7,911px | **1,140** | 112 (30-498) | 20 | 2 | 38 | **118** |
| krazmail (ref) | 15,743px | **1,186** | 78 (35-352) | 0 | 25 | 13 | **116** |
| 28a bakery | 3,409px | 237 | 35 (15-42) | 0 | 0 | 0 | **0** |
| 28b Facturo | 4,786px | 320 | 46 (28-67) | 11 | 0 | 5 | 31 |
| 28c ceramics | 3,862px | 171 | 24 (15-30) | 0 | 0 | 0 | **0** |

The Homes carry 14-28% of the refs' words. The bakery and ceramics Homes carry no numbers
at all: no price, hour, date or quantity. Checked by eye:
- **28a** closes on « L'adresse et les horaires ne sont pas renseignés », a hedge that
  writing-site-copy §4 forbids. It has no prices and no named products beyond the categories.
- **28b** shows the product's interface as one invoice in three restatements: a draft, a
  two-row form, then the finished invoice. It never shows a populated workspace.
- **28c** has no people, offer, classes, prices or visit information. Its judge calls the
  Home "an illustrated explainer".

## Per section (words · numbers)

- fiduplex: 241·30, 498·53, 67·0, 134·30, 112·5, 58·0, 30·0
- krazmail: 322·50, 78·6, 352·47, 146·4, 41·0, 127·6, 49·0, 35·0, 36·3
- 28a: 28·0, 35·0, 42·0, 35·0, 41·0, 41·0, 15·0
- 28b: 55·3, 67·8, 61·11, 31·0, 32·0, 46·9, 28·0
- 28c: 15·0, 27·0, 23·0, 23·0, 30·0, 24·0, 29·0

Every run-28 section is a lead of about 25 words plus one picture. In the refs, 2-3
sections carry the page's facts: around 100-500 words and 30-50 numbers each, set inside a
rendered interface, a steps rail or a price grid.

Check 19's `INFO` line now prints Home words and figures. Its own figure regex gives the
refs 1,140 / 119 (fiduplex) and 1,186 / 99 (krazmail). It is report only: a floor would be
filled with padding (run 23).

## Lines that caused it (Sol interview + grep)

- **Thin content:**
  - `design-web/references/layout-discipline.md`: « Default section shape: headline (≤ 8
    words) + sub-paragraph (≤ 25 words) + one asset OR one CTA. No data-dump sections »,
    which is exactly the run-28 section.
  - `agents/design-expert.toml`: « short, inside the objects ».
  - `body-sequence-bank.md` L1 (8): « verified facts only, else one marked example on
    Contact », which contradicts writing-site-copy §4 and produced the 28a hedge.
  - Judge SKETCH item 1: « A direction whose precondition the brief cannot meet is out ».
    The ceramics sketch won because it « needs no studio facts, no inventory ».
- **Flat vectors:** « built in HTML/CSS … photos support, never carry » prescribes drawing.
  Nothing said what a rendered drawing is (Sol: "none required flat silhouettes").
- **Centred column:** `grids-layout.md` « Hero Section » snippet (`max-w-3xl mx-auto
  text-center`). The judge AI tell « one width … for all » had been dropped in the run-26
  edit.

## Fix (2.1.75 source, net −94 B)

Challenger (REFUTED) fixed: the rendered-drawing examples drew a product and food (bread
cut, bowl rim; N21 (d)) and copied the run-28 subjects. They now read "a tool at work, a
layer in section, a state changing". A contact shadow is drawn in SVG or a pseudo-element,
never a `box-shadow` on text, so check 19's `boxed` count is not raised. The leftover
checklist item "Gradient orbs for depth" is deleted. Left open:
`templates/hero-glassmorphism.md` (orbs, centred `max-w-3xl`) needs an owner decision
before the file is deleted.

- writing-site-copy §2: each section carries the facts a visitor needs to decide: what is
  offered, at what price, for whom, how to buy, visit or try it, and what happens next.
  Never a caption alone.
- toml: « the facts a visitor needs to decide, inside the objects ».
- layout-discipline: default thin shape deleted. Under a ≤ 25-word lead the asset is a
  designed object holding the facts, never the lead alone.
- body-sequence-bank L1 (8): practical info sits on Home, with brief facts or else marked
  examples, never a « not provided » line.
- taste-first §Body visual objects:
  - drawn means rendered: something happens, one light direction, thickness, occlusion,
    contact shadows; a flat silhouette is clip-art;
  - software shows states (editing, review, sent).
- Judge:
  - SKETCH: a direction that skips the offer and practical facts is out.
  - AI tells add « one centred column for all », captions instead of offer, prices, steps
    and practical facts, and « flat clip-art vectors ».
  - A marked example is no tell.
- Deleted: the centred hero snippet (grids-layout) and the gradient-orb backdrop
  (ui-visual-design, a duplicate of the gated `design-motion/references/layered-backgrounds-ref.md`).
- Check 19 `INFO`: Home words and figures against the refs, report only.

## Sol interview (codex exec -s read-only, 2026-12-09, condensed quotes)

- **Thin:** « The rules pushed me toward short leads, and I let the lead become the whole
  section » (toml:194 « short, inside the objects »; writing-site-copy 30-34;
  layout-discipline:67 makes the 25-word paragraph the lead; check 19 only needed 15
  words). « Two rules pulled the other way: body-sequence-bank 334-335 "verified facts
  only, else one marked example on Contact"; the judge penalizes "caption tag", "hedges"
  and "mockup tags". » The ceramics sketch « was picked because it "needs no studio facts,
  no inventory and no stock photography" … I turned an atelier Home into a ceramics explainer. »
- **Flat:** « drawing was prescribed; clip art was not … the bakery knife cuts nothing,
  Facturo's envelope is mostly two yellow shapes, the ceramics fingers don't show
  convincing contact with the clay. »
- **Centred:** « none required them »; grids-layout:138 gives `max-w-3xl mx-auto
  text-center` as a hero example; the bakery plan chose « Frontispice centré ».
- **Rendered:** « Show something happening, then make the materials behave consistently.
  Use one light direction, visible thickness, edges that occlude each other, and contact
  shadows … For software, the equivalent is believable state: a populated editor, a review
  state and a sent or filed copy. »
- Sol also suggested « Ask once for the missing facts ». This was not adopted: headless runs
  cannot ask, and writing-site-copy §4 (marked examples) stays the recorded rule.
