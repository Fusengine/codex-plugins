# Fournil Moulinet — Design System

Register: `brand` — showcase site (vitrine) for an artisan sourdough bakery, three pages: accueil, produits, contact.
Design Read: showcase site for neighbourhood customers who want good bread and need to know when it is warm; vibe = nocturnal, exact, warm, unhurried; assets = none supplied (free-licence photography, Unsplash); constraints = static HTML/CSS/JS, French copy, no backend.
Dials: `DESIGN_VARIANCE 6` · `VISUAL_DENSITY 4` · `MOTION_INTENSITY 5` — because the subject carries its own order (a baking day runs on a clock, so the canonical skeleton is dropped for an hour-ordered body: 6), every hour has a real photograph or drawing to show but a bakery has no product UI to pack (4), and the page should feel the night pass (ground shifts, photographs rise like dough, a curve draws itself) without scrubbing or pinning (5).
Tone (one extreme): **nocturnal precision** — the bakery as a night shift that hands over to the street at dawn.
POV: good bread cannot be made fast; ours starts the day before at 17 h, which is exactly why we can tell you to the minute when it comes out of the oven.
Verb: **it rises, on schedule** — dough advances by the hour, and so does the page.
Signature element: **l'horloge du fournil** — every section is pinned to an hour of the baking day; a fixed hour rail (desktop) / hour chip (mobile) tracks it, doubles as scroll progress and section navigation; the products page is a timetable of fournées and the header and contact page compute the live "prochaine fournée" from the visitor's clock.

## Design Reference

Inspiration: https://www.dupainetdesidees.com/ (register), https://boulangerielandemaine.com/ (register)

- Corpus (pages opened and scrolled first: `parley-recode/index.html`, `stash-recode/index.html`): `parley/tokens-parley.md § 11.3` (text on a photograph: refuse the problem, put the copy in an opaque card) — gave the 4 h 10 caption card laid on the rack photograph; `stash/tokens-stash.md § 6. Images` — gave the crop-axis rule (read both aspect ratios, set `object-position` on the axis that actually crops, one photograph per surface); `stash/tokens-stash.md § Two families, and the split is absolute` — gave the type split (the grotesque never carries a sentence); `mainframe/tokens-mainframe.md § 1.1` — gave the two duration regimes with a gap (response 160/280 ms, reveal 760-900 ms, nothing between).
- Invented: **L'horloge du fournil** — derived from the bakery's own schedule (levain at 17 h, cold proof overnight, shaping at 3 h, oven at 4 h 10, shop at 7 h, fournées at 11 h 45 and 16 h 30). Mechanism: body sections ordered by hour; each section's ground is a step on a dark night-to-day ramp inside ONE dark theme (lightness 0.155 to 0.27, hue moving 48 -> 52 -> 40 -> 235 -> 70); a fixed rail lists the hours and lights the current one (IntersectionObserver); `assets/js/fournil.js` holds the single schedule object that drives the header pill, the products timetable state and the contact page's live status. Breaks if transposed: on a trade with no schedule the hours are labels with nothing behind them; on a page shorter than ~6 sections the rail has nothing to track.
- Sector sites (register only): dupainetdesidees.com, boulangerielandemaine.com — vocabulary of the fournil (fournée, levain, fermentation longue, façonnage), address, phone and hours treated as content rather than footer furniture, a calm literary voice; no prices displayed.
- Extracted: palette oklch (crust-dark grounds, chalk ink, ember accent) / typography Familjen Grotesk + Literata / depth: opaque caption cards on photographs, tinted shadows, hairlines in the ground's own hue.
- Macrostructure: Single dominant statement (hero = one full-viewport hour, "4 h 10", over the oven) + **L'horloge du fournil** (off-bank) — principle applied here: the body rewinds to the day before and walks forward hour by hour until the shop door opens; each section exists because something happens to the bread at that hour.
- NOT reproduced: section flow/order/copy skeleton of any reference.

Je reproduis: copy laid on a photograph only inside an opaque card [corpus: parley/tokens-parley.md §11.3], one photograph per surface with object-position set on the cropping axis [corpus: stash/tokens-stash.md §6], the fournil vocabulary and hours-as-content register [sector: https://www.dupainetdesidees.com/ — register]

### Colors

One locked **dark** theme. The ground moves with the hours, inside that theme; no section inverts to light.

```css
--g-dusk:  oklch(0.255 0.028 48);  /* 17 h la veille */
--g-night: oklch(0.155 0.014 52);  /* 18 h -> 3 h, page base, footer */
--g-fire:  oklch(0.2 0.036 40);    /* 4 h 10, devant le four */
--g-dawn:  oklch(0.235 0.022 235); /* 6 h, l'heure bleue */
--g-day:   oklch(0.27 0.02 70);    /* 7 h -> 19 h 30, the lit shop */
--g-raise: oklch(0.31 0.02 62);    /* raised surfaces: cards, fields */
--chalk:   oklch(0.94 0.012 78);   /* text */
--chalk-2: oklch(0.8 0.02 72);     /* secondary text */
--ember:   oklch(0.76 0.15 62);    /* accent, starved: rail marker, live dot, focus ring */
--line:    oklch(0.4 0.02 55);     /* hairline in the ground's hue, decorative only (2.11:1 on night) */
--line-ui: oklch(0.6 0.02 60);     /* borders that carry meaning: fields, pills, link underlines */
--grade:   sepia(0.18) saturate(0.88) contrast(1.05) brightness(0.95); /* one grade on every photograph */
```

Photographs: one CSS grade (`--grade`) on every image so free-licence stand-ins read as one shoot; replace with the client's own photography before launch.

Accent strategy: **drenched by the ground** (the surface is the time of day), ember **starved** — never a button fill, never a heading.
Contrast: computed in process-notes.md (chalk on every ground, chalk-2 on the lightest ground, ember on night).

### Typography

```css
--font-display: "Familjen Grotesk", ui-sans-serif, system-ui, sans-serif; /* hours, headings, labels, buttons */
--font-body: "Literata", ui-serif, Georgia, serif;                       /* every sentence */
```

Self-hosted woff2 (`assets/fonts/`), `font-display: swap`, preloaded. Split is absolute: the grotesque never carries a sentence; Literata italic appears only in the wordmark's second word and the pull quote. Scale ratio 1.333: 14 / 16 / 19 / 28 / 44 / 72 px, plus the hour numerals `clamp(72px, 11vw, 184px)`, tabular figures.

### Spacing

8pt grid (4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 144). Editorial profile. Section padding set per section, never one value. Container 1240px, gutter clamp(20px, 4vw, 48px), shared by header and content. Radius 6px on photographs and cards, 999px on buttons and pills.

### Motion

`MOTION_INTENSITY 5`. Two regimes with a gap: response 160 / 280 ms, reveal 760-900 ms. Curve `cubic-bezier(0.16, 1, 0.3, 1)`. Roles differ: photographs **rise** (clip-path inset 14% -> 0 + 28px translate, 900 ms), text **settles** (10px, 600 ms, +120 ms), the fermentation curve **draws** (stroke-dashoffset, 1800 ms), the rail marker **slides** (transform). One periodic animation: the ember dot breathing at 2.4 s while the shop is open. Everything hides only under `.js`; `prefers-reduced-motion: reduce` removes all of it.
