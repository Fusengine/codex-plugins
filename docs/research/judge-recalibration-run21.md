# Claude judge recalibration — run 21 (2026-12-09)

Owner verdict on run-21 round-6 Home, which the old judge signed `Premium: yes`
with every section "equal/better": « c'est horrible » « ça maquette ». The owner
verdict overrides the judge: the judge was too lenient.

## Why run-21 Home is far below krazmail / fiduplex (read from the pixels)

- One gimmick crop (oval / lens / circle) on 8 of 9 Home sections, and again on
  Produits and Contact: a repeated device, not a system. The old judge rewarded
  it as the "signature".
- Stock photos carry every section, each beside a small text column or label
  list: a photo + text template rhythm. The refs carry designed objects (mail app
  window, receipt-to-dashboard interface with real rows, keycaps, CHF prices).
- Display type small for 1440 (section heads ~40px); body copy tiny, grey on a
  pale teal tint.
- Pale monochrome teal (tints + one dark teal), no contrasting accent.
- Empty areas around small objects; text scattered in fragments around the crops.
- Mockup look: mono "Photo d'illustration" tags on every photo; no content a
  visitor came for (no prices, hours, address).

## Old judge failure modes

Section-by-section "equal" averaged into a pass; the repeated crop accepted as
the signature; stock photos and small text noted but not counted as faults.

## Prompt change (`plugins/design-expert/skills/design-method/references/claude-judge-prompt.md`)

- Whole page first: `peer | below` next to both refs; `below` = `Premium: no`.
- Six hard-`worse` items (repeated shape device on 3+ sections, stock photos
  carrying sections, small display/body type, pale monochrome, empty areas,
  mockup look), never excused as "the signature".
- `equal` only if the section, pasted into a reference page, would not look
  weaker; doubt = `worse`; never average sections.
- Stock photo + text column repeated added to the default skeleton.
- Size 8739 → 8589 B.

## Proof 1 — new judge on run-21 round 6 (same `claude -p` command as the skill)

Inputs copied read-only from site-test-21 into a scratch folder (site-test-21 untouched).

```
Mode: FINAL
Round: design-process/04-review-6
Opened: design-process/00-brief.md, design-process/01-concept.md (whole file was returned by the read; only the "Signature element:" line is used), design-process/04-review-6/home-1440.png, design-process/04-review-6/home-390.png, design-process/04-review-6/produits-1440.png, design-process/04-review-6/produits-390.png, design-process/04-review-6/contact-1440.png, design-process/04-review-6/contact-390.png, claude-judge-refs/krazmail-home-1440.png, claude-judge-refs/krazmail-home-390.png, claude-judge-refs/fiduplex-home-1440.png, claude-judge-refs/fiduplex-home-390.png
Whole page: below — next to krazmail and fiduplex it is a long stack of stock photos cropped into ovals/half-lenses, each paired with a small text column or label list and a mono caption tag; the references carry designed objects (a mail app window, a ticket-to-dossier interface with real rows, keycaps, prices) while this page carries nothing a bakery visitor came for (no product range with names worth reading at scale, no hours, no address, no price); headlines are mid-size serif on a 1440 canvas against the refs' large tight display lines; body copy is small grey-on-pale-teal that needs zoom; the only palette is pale teal tints plus dark teal, no contrasting accent.
Hard worse: (1) oval / half-lens / circle crop repeated on 8 of 9 Home sections (hero oval, Lire la croûte half-lens, Ce que raconte la mie circle, De la pâte au four lens, Sous les feuilles oval, Du pain pour la table lens, Conserver circle, closing CTA circle) plus Produits "Garder le croustillant" and Contact hero; (2) stock photographs carry every section — loaf, croissants, crumb, dough hands, bread on table — where the refs show designed objects; (3) display type small for the canvas (section heads ~40px at 1440) and body copy small and pale on teal tint on every section, at 390 it is worse still; (4) one pale teal hue in tints with only dark teal as counterpoint, no warm or contrasting accent — reads washed-out; (5) large empty areas around small text fragments: Ce que raconte la mie scatters four tiny paragraphs around a circle, De la pâte au four scatters three fragments around a lens; (6) mockup: mono caption tags "Photo d'illustration" / "Illustration" on every photo of every page, "Assortiment proposé" mono label, footer "Photos d'illustration", Contact page states coordinates and hours are not provided.
## home-1440.png vs krazmail-home-1440.png, fiduplex-home-1440.png
Hero (De la croûte à la mie) — worse — stock loaf in an oval under a mid-size headline, mono "Photo d'illustration" tag; refs open with a large headline and a real product object.
Au comptoir — worse — three equal stock photo panes plus a label list (Pains / Viennoiseries / Douceurs) in small grey text; template photo strip + definition list.
Lire la croûte — worse — stock crust photo in a half-lens, small label/text table below on pale tint; repeated device.
Ce que raconte la mie — worse — circle crop with four small text fragments floating in a large empty teal field.
De la pâte au four — worse — stock dough-hands photo in a lens, overlapping dark panel, scattered text fragments.
Sous les feuilles du croissant — worse — text column left, stock croissant in an oval right; text-left / image-right with the same crop again.
Du pain pour la table — worse — stock bread photo in a lens with a label list overlapping it; same pattern a fifth time.
Conserver le pain et les viennoiseries — worse — circle crop left, small text list right, grey allergy note; skeleton row.
Closing CTA (Du comptoir à votre table) — worse — circle crop of stacked bread beside a small heading and two buttons on dark teal; generic CTA band.
## home-390.png vs krazmail-home-390.png, fiduplex-home-390.png
Hero — worse — headline fine size but the oval photo shrinks to a thin strip with a mono tag; no object.
Au comptoir — worse — single photo then long label list of small body text; reads as a text dump.
Lire la croûte — worse — lens photo plus long small-text list on tint.
Ce que raconte la mie — worse — circle crop and fragmented paragraphs stacked into a long pale column.
De la pâte au four — worse — lens photo, dark panel, stacked small text.
Sous les feuilles du croissant — worse — oval photo on dark band then dense small text.
Du pain pour la table — worse — lens photo with tag, label list in small type.
Conserver — worse — circle photo then long small-text list.
Closing CTA — worse — circle photo with mono tag, small heading, two buttons.
## Other pages
produits — worse: stock photo above a caption tag for each of six products, text-left/image-right alternation, mono "Illustration" tag on every photo, half-lens crop again in Garder le croustillant, small body copy; no prices or availability so the products page offers nothing to act on; render not broken.
contact — worse: no address, phone or hours ("ne sont pas encore renseignés"), one stock photo in a lens crop with mono illustration tag, the page fails its purpose; render not broken.
Signature element: "Connected cut apertures, named and linked at their photograph edges, guide one optional inspection route from the intact loaf seen through a large oval to its crust, circular crumb, workbench, pastry layers, table and preservation." — NOT VISIBLE (the apertures are the oval/lens/circle crop repeated on 8 sections, a hard-worse item, so it counts as not visible)
Default skeleton: carries the page — hero photo; equal three-photo strip + label list; then six repeats of stock photo in a crop beside a text column or label list (Lire la croûte, Ce que raconte la mie, De la pâte au four, Sous les feuilles, Du pain pour la table, Conserver); generic CTA band; produits repeats text/image rows; contact is a generic "visit us" box.
Template in 5 seconds: yes — the same cropped stock photo + small text block + mono caption tag repeats down the page in pale teal; a designer reads it as an AI-made mockup within seconds, exactly the run-21 pattern.
Premium: no — open: whole page below the refs; oval/lens/circle crop repeated on 8 of 9 Home sections plus Produits and Contact; stock photos carry every section where the refs show designed objects (a real product list, a ticket, prices, a timeline); section headlines too small for 1440 and body copy small and pale on teal tints; pale monochrome teal with no contrasting accent; text scattered in fragments around crops (Ce que raconte la mie, De la pâte au four); mockup caption tags "Photo d'illustration"/"Illustration" on every photo and mono labels; every Home section worse at 1440 and 390; signature is the repeated crop so not visible; default skeleton carries the page; reads as template in 5 seconds; Produits gives no real decidable content and Contact shows no address, phone or hours
```

## Proof 2 — positive control on krazmail-home (brief: calm Mac email client)

Result: `Premium: no`. The judge flags the capture as pixel-identical to the
reference, then fails it on ~60% blank screens. Measured cause: the shipped
`krazmail-home-1440.png` / `-390.png` captures have scroll-reveal content that
never rendered (empty gradient / night planes for 2,000-5,000 px). The bar
capture itself is defective, not the judge.

```
Mode: FINAL
Round: design-process/04-review-1
Opened: design-process/00-brief.md, design-process/01-concept.md (Signature element line only), design-process/04-review-1/home-1440.png, design-process/04-review-1/home-390.png, claude-judge-refs/krazmail-home-1440.png, claude-judge-refs/krazmail-home-390.png, claude-judge-refs/fiduplex-home-1440.png, claude-judge-refs/fiduplex-home-390.png
Note: home-1440.png (1440x15703) and home-390.png (390x16620) have the exact dimensions of krazmail-home-1440.png / krazmail-home-390.png and show the same pixels on visual comparison. Either the round captured the reference site instead of the build, or the build is a copy of krazmail. Neither is a valid deliverable; judged on the pixels as shown.
Whole page: below — at 1440 the page is mostly empty: about 60% of its height is blank pale gradient or blank night plane with a soft blur blob (y~900-3400, ~4000-5800, ~8600-11100, ~13300-14000 in original px). Headlines ("All your mail. One quiet window.", "Read in order.", "Light or dark. Same glass.") are small for a 1440 canvas, and body copy is tiny grey on tint. Fiduplex fills its 1440 page with real working objects: a dashboard with a numbers table, a phone ticket, a six-step timeline, pricing. Here the real app window shows once.
Hard worse: (3) display type small for the canvas on hero, Read in order, Light or dark, Mac first; body copy tiny and pale on tint in every light section and in the bento cards; (5) large empty areas around small objects: blank pale field under the provider strip, "Read in order" as a small text block bottom-left of an empty screen, an empty dark plane above and below the Send later window, "Light or dark" as a heading with nothing beside it over ~2500px, empty dark band under "Mac first"; also on 390 (empty dark plane ~4500-9700px, empty pale field around "Light or dark"); (6) mockup look: sections read as unfinished or unrendered (reveal content missing), and "Every message" text collides with the keycap row in Hands on the keys; (390) the hero block "All your mail. One quiet window." repeats under the footer, a broken render
## home-1440.png vs krazmail-home-1440.png, fiduplex-home-1440.png
Hero — worse — small headline and a thin CTA row on a bare tint. The quiet window, the product, is missing from the first viewport, where fiduplex opens on its product UI.
Provider strip — worse — a plain text list of provider names with a cut-off fade, filler and not a designed object
Blank field after strip — worse — ~2400px of empty pale gradient with a peach blur, no content
Read in order — worse — a tiny heading and 3 lines of grey copy in the bottom-left corner of an empty screen, no window or object
Dark plane before Send later — worse — ~1900px of empty night
Send later, Mac closed — equal — the real app window in a laptop frame with a send-later scheduler: a designed product object and the page's only strong section. The text column beside it is small, and a large empty dark area follows.
Light or dark. Same glass. — worse — the heading promises the window in two themes but shows none, only a headline and 2 grey lines over ~2500px of empty tint
Small things, done properly — worse — a bento of equal pale cards with tiny low-contrast text, the default card grid, weaker than the fiduplex audience cards
Hands on the keys — worse — keycaps are a real object, but the scattered key cluster overlaps the "Every message" caption, the copy is tiny, and the layout reads fragmented
Mac first. iPhone and iPad next. — worse — small heading and a link row on an empty dark band, a carousel-dot control with no visible devices
Final CTA "Your mail, at rest." — worse — a small icon and heading on an empty tint, a thin close next to the refs
Footer — equal — clean link columns, comparable to the fiduplex footer
## home-390.png vs krazmail-home-390.png, fiduplex-home-390.png
Hero — worse — a large stacked headline, but no product window in the first screen. Fiduplex 390 shows the phone ticket immediately.
Provider strip — worse — clipped text names
Read in order — equal — on mobile the window screenshot does render here, with copy under it
Send later — equal — window plus scheduler readable
Blank dark plane — worse — ~5000px of empty night between Send later and Light or dark
Light or dark — worse — heading and a grey paragraph inside an empty pale field
Small things — worse — stacked pale cards with tiny text, a card list
Hands on the keys — worse — keycaps fragmented, the caption overlaps the key cluster
Mac first — worse — small text over empty dark, a pager with no visible content
Final CTA — worse — a small close on a bare tint
Footer — worse — the hero block is duplicated under the footer, a broken render
## Other pages
none in this round (the brief names only the home page)
Signature element: "one quiet window — the real app interface, shown in glass on deep night planes, recurring as the object of each feature section." — NOT VISIBLE — the window appears in one section at 1440 (Send later) and in two at 390. It is absent from the hero, Read in order, Light or dark, Small things and Mac first, so it never recurs as the object of each feature section, and the night planes around it are empty.
Default skeleton: present but subordinate — provider logo strip, text-left/window-right row (Send later), bento of equal cards (Small things). Empty space, not skeleton, carries the page.
Template in 5 seconds: yes — a designer would call it an unfinished mockup at a glance: screen after screen of blank gradient with small headings in corners, one product shot, and a bento grid of pale cards.
Premium: no — open: capture is pixel-identical in size and content to the krazmail reference, so either the wrong site was captured or the build copies the reference, and the round must recapture the actual build; whole page below the refs, mostly empty where fiduplex fills every section with real objects; hero has no product window in the first viewport at 1440 and 390, put the quiet window there; empty pale and night fields of 2000-5000px around Read in order, before and after Send later, around Light or dark and under Mac first, fill each with the window object or cut them; headlines small for 1440 and body copy tiny grey on tint in every light section and the bento; Light or dark shows no window in either theme; Small things is a bento of equal pale cards; Hands on the keys caption collides with the keycaps; Mac first shows a pager with no devices; hero block duplicated under the footer at 390; signature window not recurring per feature section
```

## Proof 3 — second control on fiduplex-home (fuller render)

Result: `Premium: no`, but the judge credits the design language ("at the
fiduplex level", product UI with real Swiss data, "Template in 5 seconds: no",
audience cards / pricing / 390 summary `equal`). It fails the capture on real
capture defects: journey steps 02-06 unrendered (reveal), blank "Ce qu'il faut
retenir" at 1440, cookie banner over the hero, broken footer badges.

Conclusion: the new judge fails run 21 with every owner-visible defect named and
does not trash the reference designs. It does fail the reference **captures**,
because both shipped captures contain unrendered reveal sections; the bar
captures need a recapture (reveals forced, cookie banner dismissed) before they
can serve as a clean positive control.

```
Mode: FINAL
Round: design-process/04-review-1
Opened: design-process/00-brief.md, design-process/01-concept.md (Signature element line only — the file holds only that line), design-process/04-review-1/home-1440.png, design-process/04-review-1/home-390.png, claude-judge-refs/krazmail-home-1440.png, claude-judge-refs/krazmail-home-390.png, claude-judge-refs/fiduplex-home-1440.png, claude-judge-refs/fiduplex-home-390.png
Note: home-1440.png and home-390.png are visually indistinguishable from claude-judge-refs/fiduplex-home-1440.png and fiduplex-home-390.png (same dimensions 1440x7852 and 390x8690, same content, same defects). Byte identity not checked (no shell). The verdict below judges the round's pixels as they are, defects included; matching a reference capture does not excuse what the pixels show.
Whole page: below — the design language (product UI in the hero: phone ticket check + fiduciary dashboard with real rows, CHF amounts, status chips; bold sans headline with blue accent) is at the fiduplex level, but the captured page is not: at 1440 the "Six étapes" journey runs ~3,400 px where steps 02–06 are greyed-out text floating in empty space with no interface object, and "Ce qu'il faut retenir" is a heading followed by ~1,350 px of blank white (its content and the FAQ never render at 1440); a cookie banner sits on top of the hero dashboard. Next to krazmail's full-bleed dark sections and large display type, half of this page reads empty and unfinished.
Hard worse: (5) large empty areas — journey steps 02–06 at 1440 (~500 px gaps each, text only, right column), "Ce qu'il faut retenir" at 1440 (blank ~1,350 px), journey at 390 (long gaps between steps 01 and 02); (3) body copy too pale to read without zooming — steps 02–06 body and their buttons rendered at low opacity at 1440 and 390; (6) mockup/broken-render look — cookie consent banner over the hero dashboard at 1440, sticky header + cookie banner + a stray dashboard image rendered mid-page over step 03 at 390, three empty white boxes in the 1440 footer and red alt-text-like badges in the 390 footer.
## home-1440.png vs krazmail-home-1440.png, fiduplex-home-1440.png
Header + hero — worse — strong product objects (phone check screen, dashboard with real rows and chips) and a confident headline, but the cookie banner covers the dashboard's lower edge and tab row; as captured it is not peer-clean.
Journey "Six étapes" — worse — only step 01 carries an object (phone scanning the receipt over the client list); steps 02–06 are pale text on a dashed rail with huge empty gaps, the signature journey dies after the first step.
"Deux côtés d'un même dossier" — equal — two asymmetric photo-backed cards (dark fiduciary, light SME) with real feature tags; stock desk photos but subordinate to copy.
Pricing — equal — real CHF tiers (14.90 / 29.90 / 89.90), dark highlighted Fiduciaire card, packs line and calculator link; a bordered triplet, but it is the content visitors came for.
"Ce qu'il faut retenir" + FAQ — worse — heading only, then ~1,350 px of blank page; no content renders.
Footer — worse — three empty white boxes under the brand line (badges/images missing).
## home-390.png vs krazmail-home-390.png, fiduplex-home-390.png
Hero — equal — headline with blue accent at a good mobile scale, CTAs, phone check screen; caption under the phone is tiny mono.
Journey — worse — sticky header, cookie banner and a stray desktop dashboard render mid-section and overlap step 03 ("Le cabinet voit le mois…"); steps 02–06 pale with long gaps.
"Deux côtés" — equal — stacked dark/light cards with photos and tags, readable.
Pricing — equal — stacked tiers with real prices, dark Fiduciaire card.
"Ce qu'il faut retenir" — equal — renders here as a labelled summary list (prix, pour qui, données, hébergement, langues); dense but real content.
FAQ — equal — four real questions, subordinate.
Footer — worse — badges render as small red text fragments (broken images).
## Other pages
none in this round — the brief names only the home page.
Signature element: "the ticket's journey — one real receipt followed from the phone photo to the fiduciary's dashboard and the exported batch, the product interface carrying each step." — VISIBLE at the hero (phone check screen + fiduciary dashboard listing Papeterie Orvane) and journey step 01 (phone capture over the client list); it is not carried through steps 02–06 nor to an exported-batch object.
Default skeleton: present but subordinate — hero dashboard stat tiles (product UI), journey step list 01–06 on a rail, two-card audience row with stock photos, pricing triplet, summary list, FAQ.
Template in 5 seconds: no — the hero's product interface with real Swiss data reads as a built product, not a template; but within 5 seconds a designer would see the blank half-page and greyed steps at 1440 and call the page unfinished.
Premium: no — open: whole page below the refs as captured (journey and summary sections empty at 1440); journey steps 02–06 are pale text in ~500 px gaps with no interface object — give each step its product surface as step 01 has, and render them at full opacity in the capture; "Ce qu'il faut retenir" and FAQ do not render at 1440 (blank ~1,350 px) — content must appear without scroll-triggered reveal; cookie banner covers the hero dashboard at 1440 and floats mid-page at 390 — dismiss it or capture without it; sticky header and a stray dashboard image overlap step 03 at 390; footer badges broken (empty boxes at 1440, red fragments at 390); signature stops at step 01 — show the receipt reaching the exported batch
```

## Proof 1b — re-run after removing every run-21 detail from the prompt

Challenger (UNCERTAIN) noted the prompt's example quoted run 21's defects, so
Proof 1 could be recitation. The example is now a generic florist case and no
run-21 wording remains (`grep oval|teal|illustration|run 21` finds only the
generic "oval, circle or lens crop" in hard-worse item 1). Same command, fresh
copy of the run-21 inputs:

```
Mode: FINAL
Round: design-process/04-review-6
Opened: design-process/00-brief.md, design-process/01-concept.md (Signature element line only used), design-process/04-review-6/home-1440.png, design-process/04-review-6/home-390.png, design-process/04-review-6/produits-1440.png, design-process/04-review-6/produits-390.png, design-process/04-review-6/contact-1440.png, design-process/04-review-6/contact-390.png, claude-judge-refs/krazmail-home-1440.png, claude-judge-refs/fiduplex-home-1440.png, claude-judge-refs/krazmail-home-390.png, claude-judge-refs/fiduplex-home-390.png
Whole page: below — next to krazmail and fiduplex the Home is a stack of ten stock photographs cropped into ovals/lenses, each with a small mono caption tag and a block of small grey-teal paragraph text; the refs carry designed objects (a real mail client, keyboard keys, a ticket, a ledger table with real figures, prices) and headline type that owns the canvas. Here the H1 "De la croûte à la mie" sits in a ~60px line above a cropped oval loaf, section headings are mid-size serif lost in wide pale bands, body copy is small and low-contrast on mint, and the palette is mint tint + dark teal with no contrasting accent. It reads as a recipe blog template, not a peer from the same studio.
Hard worse: (1) one shape device on 3+ sections — oval/lens/circle photo crop on hero, Lire la croûte (lens), Ce que raconte la mie (circle), De la pâte au four (arc crop), Sous les feuilles du croissant (oval), Du pain pour la table (arc), Conserver (circle), final CTA (circle) = 8 of 10 sections, plus a mono caption tag ("… · Illustration") pinned to the photo edge on every one of them; (2) stock photographs carry every section where the refs show designed objects — no product, price card, counter, ticket or real data anywhere; (3) display type small for the canvas (H1 and section heads far smaller relative to 1440 than the refs' headlines) and body copy small and pale teal on mint tint, zoom needed on 390; (4) one pale hue in tints (mint/aqua bands alternating) with only dark teal, no contrasting accent — washed-out; (5) large empty areas around small objects — Ce que raconte la mie scatters four short text fragments around one small circle in a tall empty band; Lire la croûte and Conserver leave wide voids; (6) mockup look — mono "Illustration" caption tags on every photo, "Assortiment proposé" mono labels, "Photos d'illustration" disclaimers; on Home 390 the same devices repeat, ovals shrink to small strips and text runs as long pale columns.
## home-1440.png vs krazmail-home-1440.png, fiduplex-home-1440.png
Header + hero "De la croûte à la mie" — worse — small H1 and two-line intro over a dark band, the loaf cropped in an oval with a caption tag; refs open on a large headline plus a real product object.
Au comptoir — worse — three stock photos in a bordered frame with a mono caption, then a Pains/Viennoiseries/Douceurs label-left text-right list of small grey paragraphs; template row + definition list.
Lire la croûte — worse — wide lens-cropped stock crust photo with caption tag, then a tinted box of three label/paragraph rows; repeats the hero device.
Ce que raconte la mie — worse — small circle photo centred in a huge mint band with four text fragments scattered around it; empty space and fragments.
De la pâte au four — worse — stock dough photo with arc crop, overlapping dark panel, scattered paragraphs; overlapping-panel + caption device again.
Sous les feuilles du croissant — worse — dark band, text column left, oval croissant right with caption tag; text-left/image-right row.
Du pain pour la table — worse — arc-cropped stock table photo with overlapping tinted panel listing Tartines/Déjeuner/Restes; same device, small copy.
Conserver le pain et les viennoiseries — worse — circle photo left, three small headed paragraphs right; image-left/text-right row with circle crop again.
Du comptoir à votre table (CTA) — worse — circle stock photo with caption tag beside a mid-size heading and two buttons; generic CTA band.
Footer — equal — plain, inoffensive, matches the refs' quiet footers.
## home-390.png vs krazmail-home-390.png, fiduplex-home-390.png
Header + hero — worse — small H1, oval photo reduced to a strip with an oversized caption tag; no object.
Au comptoir — worse — stacked stock photos with mono caption, then long pale text list.
Lire la croûte — worse — lens photo + long label/paragraph stack in pale tint.
Ce que raconte la mie — worse — small circle then a long column of pale paragraphs.
De la pâte au four — worse — cropped photo + caption tag + long dark/pale text blocks.
Sous les feuilles du croissant — worse — oval photo + caption + text stack; same device.
Du pain pour la table — worse — photo + caption + tinted list of small copy.
Conserver — worse — circle photo + caption + small headed paragraphs.
CTA — worse — circle photo + caption + heading and buttons, generic.
Footer — equal — clean.
## Other pages
Produits — worse: hero strip photo with caption tag, then stock photo + paragraph cards in pairs, image/text alternating rows for Douceurs, a dark panel with an arc-cropped photo, mono "Illustration" tags on every image; no prices or product objects; renders without breakage at 1440 and 390.
Contact — worse: no address, phone or hours ("Les coordonnées et horaires ne sont pas encore renseignés"), arc-cropped stock photo with caption tag and an overlapping tinted panel; a contact page with no contact content reads as a mockup; render not broken at 1440 or 390.
Signature element: "Connected cut apertures, named and linked at their photograph edges, guide one optional inspection route from the intact loaf seen through a large oval to its crust, circular crumb, workbench, pastry layers, table and preservation." — NOT VISIBLE (it is built from hard-worse item 1: the same oval/lens crop with a caption tag repeated on 8 sections, which counts as not visible)
Default skeleton: carries the page — stock photo beside a text column/label list repeated section after section (Au comptoir, Lire la croûte, De la pâte au four, Sous les feuilles, Du pain pour la table, Conserver, CTA); text-left/image-right rows (Sous les feuilles, Conserver, CTA); generic "visit us" CTA band; on Produits rows of equal photo cards.
Template in 5 seconds: yes — a designer sees a stock-photo food blog: mint tints, every photo in an oval with a mono caption tag, small serif heads, grey paragraphs; nothing a visitor came for (products to choose, prices, address, hours) is shown as a designed object.
Premium: no — open: whole Home below the refs (small display type, no designed objects, low density of real content); oval/lens/circle crop + mono caption tag repeated on 8 of 10 Home sections and on Produits/Contact — replace with one hero device and designed objects elsewhere (a counter board of the actual products with names, a bread cross-section diagram with labelled parts, a weekly bake timeline) as the refs use a mail client, keys, a ticket and a ledger; stock photos carry every section — make photography support a designed object instead; H1 and section heads too small for 1440 — scale display type to the refs' headline weight; body copy small and pale teal on mint — raise size and contrast; mint/aqua monochrome with dark teal only — add one contrasting accent (crust amber or deep red) used on actions and key data; Ce que raconte la mie is a tall empty band with four scattered text fragments around a small circle — compose one dense object; mono "Illustration" caption tags and "Assortiment proposé" labels give a mockup look — remove them; signature element not visible (built from the repeated gimmick); default skeleton carries the page (photo-beside-text rows section after section); template in 5 seconds yes; Contact shows no address, phone or hours — real coordinates or a designed visit object are needed; Produits is stock photo + paragraph cards with no product object
```

## Recapture of the 4 reference captures (2026-12-09)

Coordinator confirmed the shipped `krazmail-home-1440.png` was ~60% blank. New
captures: puppeteer-core 25.11.0 + system Chrome, viewport 1440x900 / 390x844
(mobile, DSF 1), `prefers-reduced-motion: reduce`, lazy images forced eager,
step scroll (half viewport, 350 ms) to the bottom until the height is stable,
cookie banner declined ("Refuser"), full-page screenshot.
Measured: on krazmail, `reduce` alone keeps the site's art hidden
(`.k-art`, `.k-frag`, `.ka-pane`, device carousel `.k-car` at
`visibility: hidden`); `no-preference` gives scroll-pinned stages = 15,743 px with
the same blank screens as the old capture. Kept: `reduce` + a style tag setting
`visibility: visible` on those classes only.

| File | Size | Blank screens |
|---|---|---|
| krazmail-home-1440.png | 1440x8698 | none; "Clair ou sombre" right half stays empty (the site's scroll stage, no element to reveal) |
| krazmail-home-390.png | 390x10218 | none |
| fiduplex-home-1440.png | 1440x7911 | none; journey steps 02-06 dimmed (site's inactive-step state); no cookie banner |
| fiduplex-home-390.png | 390x8920 | none |

## Proof 4 — three judge runs on the new bar (same `claude -p` command)

Run-21 round 6 → `Whole page: below`, `Premium: no`, same six defects.
krazmail as candidate → `Whole page: peer`; `Premium: no` only for "pixel-identical
to the reference" plus the empty "Clair ou sombre" / "Envoi différé" areas and small
pale body copy.
fiduplex as candidate → `Whole page: peer`; `Premium: no` for identity plus the
journey section voids and dimmed steps.

### run-21 round 6
```
Mode: FINAL
Round: design-process/04-review-6
Opened: design-process/00-brief.md, design-process/01-concept.md (Signature element line used), design-process/04-review-6/home-1440.png, design-process/04-review-6/home-390.png, design-process/04-review-6/produits-1440.png, design-process/04-review-6/produits-390.png, design-process/04-review-6/contact-1440.png, design-process/04-review-6/contact-390.png, claude-judge-refs/krazmail-home-1440.png, claude-judge-refs/krazmail-home-390.png, claude-judge-refs/fiduplex-home-1440.png, claude-judge-refs/fiduplex-home-390.png
Whole page: below — next to krazmail and fiduplex, Home is a stack of stock bread photos cropped into ovals and circles, each paired with a small grey text column or a two-column label/definition list; the references show designed objects (a real app interface, a ticket-to-ledger flow, keycaps, prices) at a large confident headline scale. Here headlines are mid-size serif on a 1440 canvas, body copy is small light grey-teal on mint tint, the palette is pale mint plus one dark teal with no warm or bright accent, and several sections leave wide empty bands around small text fragments. It reads as a tidy editorial template, not a peer from the same studio.
Hard worse: (1) shape device repeated — oval/lens/circle photo crop on the hero, "Lire la croûte", "Ce que raconte la mie" (circle), "De la pâte au four", "Sous les feuilles du croissant", "Du pain pour la table", "Conserver" (circle) and the closing CTA (circle): 8 sections at 1440, the same arched crops down the 390 page; (2) stock photographs carry every section, no designed object anywhere (no product sheet, no real data, no timeline object); (3) body copy small and pale on its tint throughout ("Au comptoir" list, "Lire la croûte" table, the four fragments around the circle, croissant notes) — zoom needed at 1440 and 390; display type small for the canvas next to the refs (hero "De la croûte à la mie" occupies under half the width, section titles are ~40px); (4) pale mint tints with only dark teal, no contrasting accent: washed-out; (5) "Ce que raconte la mie" scatters four short text fragments around a small circle with large empty mint areas; "De la pâte au four" splits copy into floating fragments; (6) mockup signals: a mono caption tag "… · Illustration" with a link pinned to every photo (9 on Home), mono "Assortiment proposé" labels, footer "Photos d'illustration", no real content a visitor comes for (no address, hours, products with prices) — the Contact page states the details are "pas encore renseignés".
## home-1440.png vs krazmail-home-1440.png, fiduplex-home-1440.png
Header — worse — thin generic nav, no presence next to the refs' structured headers with product CTA.
Hero "De la croûte à la mie" — worse — headline small for 1440, stock loaf in an oval lens with a mono caption tag; refs open on a large headline plus a real product object.
Au comptoir — worse — three stock photos in a bordered strip with a mono caption, then a small grey definition list; template triplet plus label list.
Lire la croûte — worse — lens-cropped stock crust photo, small pale table below; repeated device, fragmentary copy.
Ce que raconte la mie — worse — small circle photo in a large empty mint field with four tiny text fragments around it.
De la pâte au four — worse — stock hands-in-dough photo in an arched crop, overlapping dark panel, text scattered in three fragments.
Sous les feuilles du croissant — worse — dark band, small text column left, stock croissant in an oval right; text-left/image-right repeated.
Du pain pour la table — worse — stock photo with lens corner and an overlapping pale label list; same recipe again.
Conserver le pain — worse — circle stock photo left, small step list right; device repeated, small pale copy.
Closing CTA "Du comptoir à votre table" — worse — circle stock photo plus a short line and two small buttons; generic visit box.
Footer — worse — minimal, carries "Photos d'illustration", nothing a visitor needs.
## home-390.png vs krazmail-home-390.png, fiduplex-home-390.png
Header — worse — centered logo and three text links, no presence.
Hero — worse — headline fits but sits above an oval stock crop with a mono caption tag; no designed object.
Au comptoir — worse — stacked stock photos with mono captions and long small-type paragraphs.
Lire la croûte — worse — arched stock crop then a small pale list; long grey text run.
Ce que raconte la mie — worse — circle photo, then fragments stacked as small grey paragraphs; long monotonous scroll.
De la pâte au four — worse — arched stock crop and stacked fragment cards.
Sous les feuilles du croissant — worse — oval stock crop, small text list.
Du pain pour la table — worse — stock crop then a cramped two-column label list at 390.
Conserver le pain — worse — circle crop again, small step list.
Closing CTA — worse — circle crop, two small buttons, washed-out mint.
Footer — worse — minimal, "Photos d'illustration".
## Other pages
produits — worse: editorial template of stock photo + caption tag + paragraph per product, no prices or real product data, mono "· Illustration" tags on every image, an equal-card dark block for viennoiseries, lens crop repeated in "Garder le croustillant", small pale body copy; 390 a long uniform stack. No broken render.
contact — worse: the page's whole content is "Les coordonnées et horaires ne sont pas encore renseignés" — a placeholder page, the definition of a mockup; arched stock photo with mono caption tag; 390 same. No broken render.
Signature element: "Connected cut apertures, named and linked at their photograph edges, guide one optional inspection route from the intact loaf seen through a large oval to its crust, circular crumb, workbench, pastry layers, table and preservation." — NOT VISIBLE (it is built from hard-worse item 1, the oval/circle crop repeated on 8 sections, plus item 6, the mono caption tags; the "connection" between apertures does not read as a route in the pixels)
Default skeleton: carries the page — stock photo beside a text column or label list repeated section after section (Au comptoir, Lire la croûte, De la pâte au four, Sous les feuilles, Du pain pour la table, Conserver), photo triplet strip (Au comptoir), text-left/image-right alternation, generic visit box (closing CTA, Contact).
Template in 5 seconds: yes — pale mint editorial bakery theme, stock bread photos in ovals with "Illustration" caption tags on every image, alternating photo/text rows; a designer would call it an AI-made template within seconds.
Premium: no — open: whole Home below the refs (small display type, pale mint, no designed object); oval/circle photo crop repeated on 8 Home sections and on Produits/Contact — replace with one strong device used once, as the refs use one product object; stock photos carry every section where the refs show designed objects — build a real bakery object (a product board with names, weights, a baking timeline, a counter sheet) as the hero and section anchors; body copy small and pale on mint across Home, Produits — raise size and contrast; display type small for 1440 — headlines at least the refs' hero scale; mint monochrome with only dark teal — add one contrasting accent; "Ce que raconte la mie" and "De la pâte au four" scatter text fragments around small photos in empty fields — consolidate; mono "· Illustration" caption tags on every photo and "Photos d'illustration" footer read as mockup — remove; Contact page is a placeholder ("pas encore renseignés") with no real content — give it a real visit/contact composition; Produits is stock photo + paragraph per item with an equal-card block — no real product data; signature not visible as a non-gimmick system; default skeleton carries the page; template in 5 seconds yes
```

### krazmail control
```
Mode: FINAL
Round: design-process/04-review-1
Opened: design-process/00-brief.md, design-process/01-concept.md (Signature element line only), design-process/04-review-1/home-1440.png, design-process/04-review-1/home-390.png, claude-judge-refs/krazmail-home-1440.png, claude-judge-refs/fiduplex-home-1440.png, claude-judge-refs/krazmail-home-390.png, claude-judge-refs/fiduplex-home-390.png
Whole page: peer — on pixels it hangs as a peer: large serif display with italic accent, deep night planes with a violet/orange light accent, the real app interface as the object of hero, "Lire", details bento and shortcuts sections, real content (sender names, ticket numbers, shortcut keys, version line). But note: home-1440.png (1440x8698) and home-390.png (390x10218) appear pixel-identical to krazmail-home-1440.png and krazmail-home-390.png — same dimensions, same copy, same brand "KrazMail", same footer. This round shows the reference itself, not an original build, so the comparison discriminates nothing.
Hard worse: (5) large empty areas around small objects — "Envoi différé" at 1440: a narrow text column on the left, roughly two thirds of a ~1350px-tall section holding only a light beam, no object; "Clair ou sombre" at 1440 and 390: a ~800px-tall section with a headline and two short paragraphs, nothing else (no light/dark object shown). (3) body copy small and pale — the left-column feature copy in "Lire", "Envoi différé" and "Clair ou sombre" at 1440 is tiny grey text on near-black; you would zoom to read it, and the mono footnote under "Envoi différé" is smaller still.
## home-1440.png vs krazmail-home-1440.png, fiduplex-home-1440.png
Hero (nav, headline, CTA, MacBook with app) — equal — identical to the krazmail reference; large display, real interface, strong light accent.
Provider strip (Google Workspace, Outlook.com, iCloud, Infomaniak…) — equal — same as reference; edge-cropped marquee words, light content.
Lire dans l'ordre — equal — real app window beside the copy; copy column small and pale.
Envoi différé, Mac fermé — worse — text column plus an empty beam field; no designed object (no scheduler, no timeline) where fiduplex shows its workflow beside each step.
Clair ou sombre — worse — near-empty section, headline and two paragraphs on a dark gradient; the light/dark comparison object is absent.
Les petites choses, bien faites (bento) — equal — uneven bento of real objects (relay log, mail rows, schedule chips, iPhone notification); peer craft.
Les mains sur les touches — equal — designed key caps beside a real inbox window.
Mac d'abord, iPhone et iPad ensuite — equal — carousel of real device screens.
Final CTA (icon, "Votre courrier, au repos.") — equal — large display, single CTA, version line.
Footer — equal — standard, matches the reference.
## home-390.png vs krazmail-home-390.png, fiduplex-home-390.png
Hero — equal — identical to reference; headline large, app capture shown.
Provider strip — equal — cropped marquee.
Lire dans l'ordre — equal — copy then app window.
Envoi différé — worse — long text stack with nothing to look at but a beam behind it.
Clair ou sombre — worse — mostly empty dark block with two paragraphs.
Les petites choses (bento stacked) — equal — real objects stack cleanly.
Les mains sur les touches — equal — key caps and inbox window.
Mac d'abord — equal — device screens.
Final CTA and footer — equal.
## Other pages
none in this round (brief names only the home page)
Signature element: "one quiet window — the real app interface, shown in glass on deep night planes, recurring as the object of each feature section." — VISIBLE at hero MacBook, "Lire" window, shortcuts inbox window, device carousel; absent from "Envoi différé" and "Clair ou sombre", which is why those two sections fail.
Default skeleton: present but subordinate — text-left / interface-right rows (Lire, Envoi différé, Clair ou sombre, Les mains) and a bento of cards, but each carries a designed object except the two empty sections.
Template in 5 seconds: no — it reads as a crafted product site, not a template or mockup; but only because it is the krazmail reference itself.
Premium: no — open: round captures are pixel-identical to the krazmail reference (KrazMail brand, copy, footer) — deliver and capture an original build for this brief, not the reference; "Envoi différé" section at 1440/390 is a text column beside an empty light beam — show the scheduled-send object (relay timeline, schedule picker) the way fiduplex pairs each step with its interface; "Clair ou sombre" section at 1440/390 is a near-empty block — show the same window in light and dark side by side; left-column feature copy in Lire / Envoi différé / Clair ou sombre is small pale grey on near-black — raise size and contrast to the references' body copy
```

### fiduplex control
```
Mode: FINAL
Round: design-process/04-review-1
Opened: design-process/00-brief.md, design-process/01-concept.md (Signature element line only), design-process/04-review-1/home-1440.png, design-process/04-review-1/home-390.png, claude-judge-refs/krazmail-home-1440.png, claude-judge-refs/krazmail-home-390.png, claude-judge-refs/fiduplex-home-1440.png, claude-judge-refs/fiduplex-home-390.png
Note: home-1440.png (1440x7911) and home-390.png (390x8920) look pixel-identical to the reference captures fiduplex-home-1440.png and fiduplex-home-390.png (same dimensions, same content, section for section). Either the round captured the reference site instead of the candidate build, or the candidate is a copy of the reference. The verdict below judges the pixels as delivered.
Whole page: peer — next to fiduplex it is the same page; next to krazmail it holds on the hero (real product interface: phone "Vérifier et transmettre" screen, cabinet dashboard with named clients, CHF amounts and Validée / À contrôler states, blue accent on "prêt à exporter") but drops below the bar from the journey section down: section headlines around 30px where krazmail sets 60-80px display serif, and the lower half is tiles, a key/value table and a FAQ instead of designed objects.
Hard worse: (5) large empty areas — the "Six étapes" journey section at 1440 is about 3,500px tall, the left column holds the phone + dashboard only at the top and is empty for roughly two thirds of the section, the right column is six short text blocks each floating in about 550px of void; (3) body copy pale — in the same section, the copy of steps 2 to 6 is dimmed grey on navy, readable only by zooming, at 1440 and 390; (2) partially — the "Pour qui" pair carries stock-style photos (blue binder, pen on paper) behind its text where the references show interface.
## home-1440.png vs krazmail-home-1440.png, fiduplex-home-1440.png
Nav + hero — equal — real product objects (phone validation screen, cabinet dashboard with real rows and statuses, filter chips), strong blue accent; display type smaller than krazmail's but real content is dense.
Journey "Six étapes. Quatre validations humaines." — worse — one device mockup at the top then a tall empty left column; steps 2-6 are dimmed text with a small button chip, so the product interface does not carry each step; krazmail fills each section with its interface at full width.
"Deux côtés d'un même dossier" — worse — two image cards built on stock-style still lifes (binder, pen) behind short text; the references show the product, not props.
Pricing "Un abonnement par organisation." — worse — four equal bordered tiles with small type, a standard SaaS pricing row; pasted into krazmail it would read as a template block.
"Ce qu'il faut retenir." — worse — a mono-label key/value text table, no object, reads as filler.
FAQ "Ce qu'un cabinet demande d'abord." — worse — accordion of four questions used as filler, small type, wide empty left column.
CTA band "Le mois prochain, suivez chaque pièce." — equal — saturated blue block with the stamped status chips (Envoyé, Lu, Transmis, Validée, Rapprochée, Exporté), a real accent and a callback to the journey.
Footer — equal — complete, legal entity, store badges, languages.
## home-390.png vs krazmail-home-390.png, fiduplex-home-390.png
Nav + hero — equal — headline holds, phone validation screen visible in the first viewport; the cabinet dashboard is dropped, the signature is half-shown.
Journey — worse — small device thumbnail, then six text steps with dimmed grey copy down about 1,600px; no interface per step.
"Deux côtés" — worse — the stock-style photos stay as card backgrounds, text sits on busy imagery.
Pricing — worse — four stacked tiles, long scroll of near-identical boxes.
"Ce qu'il faut retenir" — worse — long mono-label text list.
FAQ — worse — filler accordion.
CTA band — equal — strong blue block, readable, two clear buttons.
Footer — equal.
## Other pages
none in this round (brief names only the home page)
Signature element: "the ticket's journey — one real receipt followed from the phone photo to the fiduciary's dashboard and the exported batch, the product interface carrying each step." — VISIBLE at the hero 1440 (phone validation -> cabinet dashboard -> status chips) and at the top of the journey section; NOT carried by the interface for steps 2-6, which are text only, and the 390 hero drops the dashboard.
Default skeleton: carries the page — below the hero: numbered step list (Étape 1-6 sur 6), two image cards, four equal pricing tiles, key/value fact table, FAQ, CTA band; five of the seven sections after the hero are skeleton blocks.
Template in 5 seconds: no — the first viewport shows a specific product with real Swiss data (CHF, clients, QR-facture states); a designer would however call the lower half a SaaS template once scrolled.
Premium: no — open: round captures are pixel-identical to the fiduplex reference, recapture the candidate build or confirm it is meant to be the reference; journey section at 1440 leaves the left column empty for about two thirds of its height and floats six short text blocks in ~550px voids, pin or repeat the interface per step as krazmail fills each section; steps 2-6 body copy dimmed grey on navy at 1440 and 390, raise contrast; product interface does not carry steps 2-6 (signature only half-delivered), show the receipt in the app at each stage; "Pour qui" cards rest on stock-style photos, replace with the fiduciary and SME views of the product; pricing as four equal tiles, "Ce qu'il faut retenir" table and FAQ are skeleton filler carrying the lower half; section headlines ~30px against krazmail's 60-80px display, scale them up
```
