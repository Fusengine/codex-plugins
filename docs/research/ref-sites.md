# Owner reference sites vs run 5 — measured

Date: 2026-12-06. Owner's bar (verbatim): « krazmail.app c'est claude fiduplex.ch c'est claude aussi ».
Measured with computed styles after a stepped scroll to the end (Chrome, DPR 1). Captures in `ref-sites/`
(fuse-browser, full page, scrolled to end then back).

## Metrics

`p` = dominant paragraph size (most characters). Ratios use `p`; `/body` in brackets.
Words = visible `body.innerText` (nav + footer included).

| Page | w | h1 | h2 (n) | h3 (n) | body / p | h1/p [h1/body] | h2/p | sections in main | words | words/section | page height | words / 1000px | font families | text colours | bg colours | img / svg |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| krazmail home | 1440 | 69.1 | 64 (7) | 56 (16) | 15 / 15 | 4.61 [4.61] | 4.27 | 9 | 1184 | 34–491, median 50 | 15703 | 75* | 4 (Instrument Sans, Instrument Serif, DM Mono, system) | 31 | 71 | 0 / 14 |
| krazmail features | 1440 | 62.2 | 57.6 (6) | – | 15 / 12 | 5.18 [4.15] | 4.80 | 7 | 1303 | 16–361, median 205 | 5771 | 226 | 4 | 25 | 70 | 0 / 4 |
| fiduplex home | 1440 | 48 | 31.3 (6) | 19.6 (15) | 16 / 18 | 2.67 [3.00] | 1.74 | 7 | 1283 | 30–527, median 117 | 7852 | 163 | 2 (Public Sans, JetBrains Mono) | 18 | 24 | 7 / 19 |
| fiduplex produit | 1440 | 48 | 31.3 (9) | 19.6 (3) | 16 / 16 | 3.00 [3.00] | 1.96 | 11 | 1565 | 19–199, median 177 | 7496 | 209 | 2 | 19 | 28 | 7 / 12 |
| **run 5** | 1440 | **118.8** | 64.8 (1) | 38 (3) | 16 / 20 | 5.94 [**7.43**] | 3.24 | **2** | **46** | 9–20 | 1650 | **28** | 2 (Newsreader, DM Sans) | **4** | **2** | 4 / 0 |
| krazmail home | 390 | 44.9 | 36 (7) | 32 (16) | 15 / 14 | 3.20 [2.99] | 2.57 | 9 | 1213 | — | 16305 | 74* | 4 | 31 | 73 | 0 / 14 |
| krazmail features | 390 | 40 | 36 (6) | – | 15 / 12 | 3.33 [2.67] | 3.00 | 7 | 1272 | — | 5481 | 232 | 4 | 25 | 71 | 0 / 4 |
| fiduplex home | 390 | 30 | 22 (6) | 17 (15) | 16 / 16.2 | 1.85 [1.88] | 1.36 | 7 | 1141 | — | 8690 | 131 | 2 | 16 | 21 | 7 / 16 |
| fiduplex produit | 390 | 30 | 22 (9) | 17 (3) | 16 / 16 | 1.88 [1.88] | 1.38 | 11 | 1516 | — | 12545 | 121 | 2 | 19 | 28 | 7 / 9 |
| **run 5** | 390 | **56.2** | 38 (1) | 26 (3) | 16 / 20 | 2.81 [**3.51**] | 1.90 | 2 | 46 | — | 1514 | 30 | 2 | 4 | 2 | 4 / 0 |

\* krazmail home carries pinned scroll scenes (sticky stages several viewports tall); the full-page
capture shows them as empty bands and they inflate the height. Real density per screen is higher.
fiduplex home "Ce qu'il faut retenir" also renders blank at 1440 in the capture (reveal not fired);
the 390 capture shows it filled.

## Derived calibration (observed on the owner's references)

- **h1 absolute ceiling**: 48–69px at 1440, 30–45px at 390. Run 5: 118.8 / 56.2.
- **h1/body ceiling**: ≤ 4.6 at 1440 (range 3.0–4.6), ≤ 3.0 at 390. Run 5: 7.43 / 3.51.
- **h2**: 31–64px at 1440, ratio to p 1.7–4.8. Run 5's h2 (64.8, 3.24) is inside that band: the
  defect is the h1 and the absence of content, not the h2 size.
- **Heading count**: ≥ 6 h2 per page on every reference; run 5 has 1.
- **Density floor**: ≥ 1100 visible words per page (observed 1141–1565), ≥ 7 sections in main
  (observed 7–11), ≥ 74 words per 1000px of height (observed 74–232). Run 5: 46 words, 2 sections,
  28 words/1000px — 25× under the floor on words.
- **Visual matter**: every reference section carries a drawn product surface (app windows, phone,
  table, stepper, pricing) built in HTML/CSS; krazmail ships 0 `<img>`, fiduplex 7 `<img>` + drawn
  mocks. Run 5 has 4 photos and nothing else.
- **Palette breadth**: 16–31 text colours, 21–73 background colours on the references vs 4 / 2 on
  run 5.

## Five differences (numbers only)

1. **Content volume**: references 1141–1565 words over 7–11 sections; run 5 has 46 words over 2
   sections (hero 20 words, product grid 9 words).
2. **Heading scale**: reference h1 48–69px (h1/body 3.0–4.6); run 5 h1 118.8px (7.43). On mobile
   30–45px vs 56px.
3. **Structure**: references chain 7–11 distinct section types — stepper of 6 steps with 4
   "décision n sur 4" markers, 3-tier pricing, key-facts list (7 label/answer pairs), FAQ (4+),
   audience split (2 cards), mega-footer (3–4 columns, 15+ links); krazmail adds a 5-tab feature
   index and alternating 2-column feature rooms each with a numbered 3-item list. Run 5: hero +
   one 3-card grid + footer.
4. **Imagery**: references draw the product itself (krazmail: 6 app-window mockups on features,
   0 photos; fiduplex: phone + desktop app + tables with real-looking fictitious data and statuses
   in every section). Run 5: 4 stock photos, no drawn surface, no data.
5. **Components and type system**: references use 2–4 families including a mono for data/labels
   (DM Mono, JetBrains Mono), 16–31 text colours, status pills, tables, numbered lists, tabs; run 5
   uses 2 families, 4 text colours, 0 lists, 0 tables, 1 button.

## Not verified

- Sticky/pinned scenes (krazmail home, fiduplex stepper) cannot be fully represented in a static
  full-page capture; section words/heights there are DOM-measured, not visual.
- "Sections in main" counts direct children of `<main>` (unwrapped one level when single child);
  reference markup granularity may differ slightly.
