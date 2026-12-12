# Recodes audit: what the 15 reference pages look like, and which to use as a base

Date: 2026-12-10. Source pages: `plugins/design-expert/skills/design-web/references/refs-design/*-recode/index.html`.
Captures: `captures/{name}-1365-full.png` (15 recodes + `krazmail-1365-full.png` + `fiduplex-1365-full.png`).
Radii: grepped from each folder's `styles.css` (the coordinator asked for a grep, not a browser measurement).

Owner complaint behind this audit: « gpt fais trop de truc anguleux » (GPT makes things too angular). The radius
column below shows which bases carry soft geometry natively, so a Codex run never has to invent it.

## 1. Three subjects: which recode to start from

| Subject | Base recode | Sections to take (class names from that `index.html`) | CSS to take (from that `styles.css`) |
|---|---|---|---|
| **Local bakery** (light, warm, photo-led) | **parley** | `.hero` (an inset rounded photo card with a serif display line, an italic second line, and a floating mock overlapping its bottom edge; swap the mock for a product/opening-hours card); `#problem` (three numbered `01 02 03` soft cards: use them for 3 house breads or 3 promises); `.band-short` (one centred sentence); `.bleed` (a full-bleed photographic band cutting the text spine: the oven or the counter); `#faq` (all answers open, no accordion: hours, orders, allergens); `.bleed-cta` (a closing photo with a small centred card) | `--r-md:12px` cards, `--r-lg:16px` panels, `--r-2xl:32px` hero card, `999px` buttons/chips; the alternating `band-base` / `band-tint` grounds; `--ink:#2c3a4b` slate ink (warm it for the bakery). Keep the light ground and the serif display + italic pairing. |
| **Facturo** (freelance invoicing SaaS) | **stripe** (structure and drawn UI) | `.hero` (left-aligned headline, gradient wash at the right edge); `.logos` row; `.suite` bento of `.tile` blocks, each with a drawn product mockup (checkout, billing meter, accounts table): redraw them as invoice, quote→invoice and payment-status screens; `.pillar` (4 figures in columns, but only with real numbers); `.testimonial`; `.infra` | **Do not take stripe's radius as is**: it is 4px (`--r-xs`, 23 uses) and 8px (`--r-sm`), which is the angular look the owner rejects. Use stripe's own larger tokens instead: `--r-lg:16px` for tiles, `--r-xl:20px` for drawn windows, `--r-pill:999px` for buttons. Keep the bento `grid-template` and the drawn-in-markup mockups (no screenshots needed). Replace Inter (`--font`) per the forbidden-font rule. |
| **Argile & Feu** (ceramic workshop, Lyon) | **stash** | `.hero` (a rounded photographic card filling the first screen, with serif headline and italic second line); `.problem` (three soft cards: workshops, courses, pieces); `.fix` (a large photo card with a numbered 01/02/03 strip under it: shape, dry, fire); `.promise` (a photo card with pill chips: use them for clay types or course dates); `.pricing`; `.faq`; `.closing` | `--r-card:1.5rem` (24px), `--r-hero:2rem` (32px), `--r-frame:2.5rem` (40px), `--r-pill:999px`, `--r-field:.75rem`. The dark teal ground (`--bg-page:#05171a`, `--bg-panel`, `--bg-card`, `--bg-raised`) re-hued toward a kiln/earth tone; the warm orange-on-dark accent already reads as fire. Drop `.agent` and `.ios` (app sections); put real workshop photographs in every photo card. |

Why these three: all three are among the five softest recodes (section 3), and each one carries the kind of matter its
subject has: photographs (bakery, ceramics) or drawn product screens (invoicing). Parley is light and calm for a
neighbourhood shop. Stash's rounded photo cards are the only device in the corpus that turns photography into the whole
composition, which is what a craft workshop has to show. Stripe is the only fintech-shaped page, so it gets its
structure, with the radius raised.

## 2. Closest to krazmail.app and fiduplex.ch (as seen on the captures)

- **krazmail.app**: light lavender ground; a serif headline with an italic coloured second clause; a MacBook mockup
  showing the app; a provider logo row; then alternating text + device bands, and a deep navy band with a light beam.
  1. **parley**: the same serif-plus-italic display line, light ground, an app window floating over a photograph,
     and soft 12–32px geometry.
  2. **stash**: serif italic accents in the headline, a drawn app window and a phone, rounded panels. Dark like
     krazmail's second half.
  3. **cursor**: light warm ground, real-looking app windows set on painted plates, alternating text/window bands,
     the same "the product window is the art direction" approach.
- **fiduplex.ch**: light ground; a dense hero with a phone mock plus a ledger table; a numbered process timeline
  (01–05) with a dashed vertical rail; two audience cards with photographs; a pricing band; a large footer.
  1. **stripe**: light, dense, finance; drawn product UI (checkout, tables) is the visual matter, exactly like
     FiduPleX's ledger.
  2. **parley**: numbered `01 02 03` cards, a phone mock, a floating detail card, soft panels on a light tint.
  3. **cursor**: light, alternating text/app-window bands, the same sober product-first register.

## 3. One row per recode

Radius = what the `styles.css` grep returns (most-used first). Soft = buttons are pills and cards/windows are ≥ 12px.

| Recode | Ground | Structure (sections, top to bottom) | Signature objects | Buttons / cards / windows radius | Soft or angular | Fits |
|---|---|---|---|---|---|---|
| cursor | light warm (beige) | nav · one-line hero + 2 buttons · big painted plate with app windows · logo tiles · 4–5 alternating text/window bands · … | floating app windows on oil-painting plates; CSS-drawn phone | buttons `999px`; cards `4px` (`--r-xs`, 12 uses) / `8px` (`--r-md`); windows `8px` | mixed, leaning angular (pills on small squares) | SaaS / dev tool, B2B tool |
| dispatch | dark (near black, warm sky) | nav pill · photo hero card + headline with italic line · terminal pulled into the hero · manifesto · 3 numbered steps · 6-card platform grid · terminal with tabs · … pricing calculator | terminal chassis, browser chassis, chat overlay, serif italic accents in orange | buttons `999px` (19 uses); cards `24px` (`--r-card`); windows `32px` (`--r-frame`), `28px` | **soft** | SaaS / dev tool, API product |
| endlesstools | dark (black) | nav · centred hero · drifting tile mosaic · centred title + large video slot · 4-col feature objects · … | 3D object renders as feature icons, video tiles with chip tags | buttons `999px`; cards `12px`; controls `7px` | soft-ish | creative tool, studio |
| fora | dark (black, dusk landscape) | nav · centred hero + pill CTA · app window over a landscape photo · intro paragraph · tabbed features with window · … pricing · footer | one app window carrying every claim, 1px white-10% hairline, landscape photography | buttons `768px` pill (`--rayon-bouton`); cards `16px` / `24px`; windows `18px` / `32px` | **soft** | SaaS for creators / community |
| harness | dark (black) | mega-nav · left headline + 3D pipe render · logo marquee · repeated "AI for X" blocks: big centred title + pipeline window + feature row · … form · footer | pipeline/test-run windows with green checks, blue gradient title words | buttons `999px` / `32px`; cards `8px`; media `10px`, promo `24px` | mixed | B2B tool, DevOps / enterprise SaaS |
| linear | dark (near black) | nav · huge left headline · full app mockup · logo row · manifesto text · 3 FIG dot-matrix columns · numbered `1.0/1.1` product sections with kanban/chat mocks · … | app-window mockups, dot-matrix figures, numbered document index | buttons `999px`; cards `4px` / `6px` (12 + 11 uses); windows `8px`–`22px` | **angular** (small radii dominate) | SaaS / dev tool, B2B tool |
| mainframe | dark (black) | nav · centred short hero · video carousel · 3-cell feature box · sticky list + stacked media · … | one 10px inset-hairline frame on every media | buttons `999px`; everything else one `10px` (`--radius`) | mid (one radius) | SaaS / AI tool. Capture: remote images did not load |
| mosa | dark (olive black, mountain photo) | nav with boxed links · full-bleed photo hero, left headline · 3 cards with mono UI fragments · tabbed use cases · 3 steps with photo · 6-card benefits grid · … | gold-yellow rectangular CTA, mono uppercase labels, fake UI over photos | buttons `4px` (`--radius`, 16 uses); cards `4px` / `6px`; avatars `50%` | **angular** (one 4px radius everywhere) | AI SaaS, serious B2B |
| parley | light (grey-blue) | nav · inset rounded photo hero + floating chat window · 3 numbered cards · how-it-works (tint) with detail card · 3 text columns · full-bleed mountain band · API 2×2 cards · photo band + terminal · phone section · … pricing · FAQ all open · bleed CTA | serif display with italic second line, floating chat/interface mocks, phone chassis, full-bleed landscape photographs | buttons `999px` (11 uses); cards `16px` (`--r-lg`) / `12px`; hero/windows `24px` / `32px` | **soft** | SaaS for small business, local shop, service |
| reve | light (white on `neutral-50`), black hero | black hero with tile strip · 7 capability panels bleeding off alternate edges · templates · … | before/after editing panels, drifting card strip | buttons `999px` (`--radius-full`); panels `16px`–`32px` | soft | creative / AI image tool, studio. Capture: remote images did not load |
| stash | dark (deep teal) | nav pill · rounded photo hero card · problem + 3 soft cards · large photo card + 3 numbered steps · agent window beside photo · photo card with pill chips · 3 figure cards · iOS card with phone · pricing · FAQ · closing · footer | rounded photographic cards (six of nine sections), serif italic accents in coral, phone chassis | buttons `999px` (10 uses); cards `24px`; hero `32px`; frames `40px`; phone `48px` | **soft** (softest in the corpus) | consumer app, craft / studio, lifestyle brand |
| stripe | light (white, gradient washes) | mega-nav · left hero with gradient wash · logo row · bento of 6 tiles with drawn mockups · gradient promo card · 4 figures + ray burst · "sizes" sections · … testimonial · infra | drawn checkout/billing/accounts UI, 46-ray burst, colour gradient washes | buttons `4px` (`--r-xs`, 23 uses); cards `8px` (`--r-sm`); larger `16px`/`20px` tokens exist but are rarely used | **angular** | fintech, SaaS, B2B platform |
| supercommon | dark (black) | logo · two-line lowercase hero · MacBook screen with price button · manifesto · metronome photo with "stillness. / motion." · lowercase one-liner · DAW screenshot · … | single lowercase display line, metallic photography, voids | `2px`–`4px` only, no pills | **angular** (most square page) | luxury product, indie software, studio |
| umbrel | dark (black) | nav pill · centred hero + 3 app icons · solo band (product photo) · duet band (two products) · bento of photo cards · app showcase card · … | product photography on black, rounded bento cards, app icon collage | buttons `99px` pill; cards `24px` (`--r-l`) / `22px`; small `12px` | **soft** | hardware / consumer product, shop |
| xai | light (white) | nav · centred hero with "NEW" chip · 2×2 bento (chat, terminal, imagine, voice) · code window on a copper plate · 3 big figures · news cards · 2 plans · footer | drawn chat bubbles, terminal, waveform, code window with corner brackets | buttons `9999px` (13 uses); cards `1rem`/`.75rem` (12–16px) | **soft** | AI / API platform, SaaS |

Softest five (pill buttons, cards ≥ 16px, windows ≥ 24px): **stash, dispatch, parley, fora, umbrel**.
Most angular: **supercommon, mosa, stripe, linear** (radius ≤ 8px on cards and/or buttons). When Codex leans on one of
these four, it reproduces the angular look the owner rejects; for a soft subject, start from the first list.

## 4. Capture limits (stated, not hidden)

- `browser_shots_batch` (the method the coordinator ordered) captured at **1365px**, not 1440, with no scroll and no
  reduced-motion flag. Content that waits for a scroll reveal stays blank: krazmail (feature bands after the second
  device), fiduplex (timeline steps 02–05 faded, pricing band empty), the lower part of stash (pricing, FAQ, closing),
  parley (pricing), endlesstools (the mosaic and video slot).
- reve and mainframe load their images remotely; those did not render (broken-image boxes). Their rows rely on the
  visible layout plus the CSS grep.
- The 390px captures were skipped by order of the coordinator.
