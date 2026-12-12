# Design reference corpus — fifteen pages

**Fifteen rebuilds** (`*-recode/`) — public pages rebuilt by hand from their live source,
each reviewed and accepted by the owner. They are the HTML templates of this plugin: every
folder holds `index.html`, `styles.css`, one or more `motion*.js`, plus the two markdown
files described below. The five most recent — `mosa`, `stash`, `parley`, `dispatch`,
`stripe` — also carry an `img/` subfolder (22 local `.webp` photographs).

Every value here was measured against something that actually shipped, which is what makes
`[measured]` mean anything. They are **inspiration**: you study how they are built and
build your own page at that level — you never copy their files or their structure.

---

## Look before you read — the order is not negotiable

These fifteen are **pages**, not documentation. They were accepted one by one *on the
render*, by eye, and that judgment is the only thing in this folder that was never written
down. The procedure that uses them is `../../../design-method/SKILL.md` §Reference study:
pick the 2-3 nearest, then for each:

```
open design-web/references/refs-design/{reference}-recode/index.html
```

| Order | What you open | What you are there for |
|---|---|---|
| 1 | `index.html`, rendered in a browser, scrolled to the bottom | what the page **is**: how the hero is composed, how its objects are built, its rhythm, its finish |
| 2 | `index.html` + `styles.css`, read as code | **how** it is built: the markup of those objects, the radius scale, shadows, masks, spacing |
| 3 | `design-system.md` | the **decision** — register, tone, `Dials:` line, signature element, macrostructure |
| 4 | `tokens-<name>.md` | the **values**, once you know which procedure you want and have seen what it gives |

**Measured values let you *reproduce* a procedure. They never let you *choose* one.**
`VISUAL_DENSITY 2` read in a table and seen on screen are not the same information: the
first is a number, the second is `reve` giving one capability the full window — with
fifty-one images inside it. An agent that reads the number and skips the render infers
"sparse means empty" and ships three screens with nothing on them. That has happened on a
real brief. A degraded offline render (see *Network dependency*) is a reason to note what
you are missing, never a reason to skip the render.

---

## The one rule: borrow a technique, never a composition

A technique is a mechanism: how a scrim is layered, how a marquee loops without a jump,
how a card gets a hairline without a border, how an app window is drawn in markup. It
transposes. A composition is *this* page for *this* brand: its section order, its
proportions, its tone. It does not.

**The test.** Could the element you are about to reuse sit on a brand in an unrelated
sector without changing a single pixel? Then you copied a composition — rework it. Umbrel's
marquee mechanism on a driving school, yes. Umbrel's hero on a driving school, no.

You may also build a procedure that appears in no file here, derived from the subject and
documented — `../design-inspiration.md` §*You may invent a procedure* owns that rule.

Register comes from the subject you design for: all fifteen are software products, twelve
dark and dense (`parley`, `stripe` and `cursor` are the light ones). What they give across
every register is a **level of execution**, a floor to clear.

---

## Two documents per folder

| File | Answers | Holds |
|---|---|---|
| `tokens-<name>.md` | **how** | the procedures, the measured values, the traps |
| `design-system.md` | **what** and **why** | register, tone, dials, signature element, the named macrostructure and its section sequence |

**Both come after the render and the code.** The technique index below tells you **where a
procedure is written down** — not what it looks like nor whether it suits your subject; the
render answers the first, `design-system.md` the second.

**A page's structure is studied, never transposed.** Its section order is indexed in
`../../../design-method/references/body-sequence-bank.md` and first-screen treatments in
`../../../design-method/references/macrostructure-bank.md`; your page picks or forges its
own from those, in your subject's terms.

---

## Technique index

**Name the verb first.** The table is sorted by technique, so it answers *how do I build X*.
Before opening it, name what the subject physically is and what it does — a printed sheet
can be cut or torn; a schedule advances; an archive stacks; a tool has a before and an
after — then scan for the **verb**: what tears, slides, opens, loops, reveals, executes.
`design-review/references/pre-flight-checklist.md` check 18 makes this a gate. Never pick
by resemblance of tone. Two pages show a verb deciding a whole page with no row behind it:
`mainframe` ("it closes" — ordered by decreasing display surface) and `dispatch` ("it
executes" — every claim followed by a surface that runs it).

| Technique | Source | Section |
|---|---|---|
| Two-track marquee, loop with no visible jump | umbrel | `## 0. The six techniques to remember` |
| Radial gradient anchored at block top | umbrel | `## 4. Colors` |
| Hairlines and shadows as separators | umbrel | `## 7. Hairlines and shadows` |
| Nav scrim / pill that closes on scroll | fora | `## 5 quinquies. The nav bar's scrim` |
| Inset-hairline card (two boxes, no border) | fora | `## 6. The two pieces worth reusing` |
| Text that lights up on entry | fora | `## 5 bis. The text that lights up` |
| `opacity:0` in a scraped export is NOT design | fora | `## 1. The trap in the source` |
| Rotating tabs, media above the tab row | harness | `## 3. Reusable techniques` |
| CSS-animated SVG scenes, no library | harness | `## 10. Offline autonomy` |
| Tokens organised by role, not by value | harness | `## 4. Tokens, by role` |
| Page skeleton before anything else | linear | `## 4 bis. Page structure` |
| Masking and light techniques | linear | `## 6. Masking and light techniques` |
| Button architecture | linear | `## 7. Buttons — architecture` |
| Four structural techniques worth copying | cursor | `## 7. Four structural techniques` |
| Techniques that get missed on a first pass | cursor | `## 3 bis. Four techniques measured late` |
| Holding a page together **without images** | supercommon | `## 1. What holds this page together` |
| Same, second treatment | xai | `## 7. How the page holds together without images` |
| Bento mockups | xai | `## 3. The four bento mockups` |
| Code block as a design object | xai | `## 4. The code block` |
| Video as page material (eight of them) | endlesstools | `## 1. The main technique` |
| Opening mosaic | endlesstools | `## 1 bis. The opening mosaic` |
| Header veil | reve | `## 2. The header veil` |
| Application UI patterns | reve | `## 4. Application UI patterns` |
| Surface hierarchy | reve | `## 3. Surface hierarchy` |
| Motion system as the page's backbone | mainframe | `## 1. The motion system` |
| Product screenshots **recreated in HTML/CSS**, no capture (7 mockups, 0 `<svg>`) | stripe | `## 5. Recreating product screenshots` |
| Same, four surfaces including two terminal chassis | dispatch | `## 5. The code block as technical proof` |
| Same, four floating interface mocks on a light page | parley | `### 5.3 The four floating interface mocks` |
| Fake interface drawn on top of a photograph | mosa | `### 5.3 The fake interfaces` |
| Multi-hue gradient — never a round angle, stops outside 0-100%, 3 hues max per declaration | stripe | `### 2.3 Building multi-hue gradients` |
| Fan of blurred ribbons (elongated ellipses on one off-canvas anchor) | stripe | `### 1.3 The hero animation` |
| Interactive calculator on a **log10** scale | dispatch | `## 6. The interactive calculator` |
| Running a light page in a dark register — what it costs, item by item | parley | `## 11. On being the light one` |
| Dark type laid on a pale photograph (3-stop wash + white `text-shadow`) | parley | `### 11.3 Text on a pale photograph` |
| Cropping with `object-position` on the axis that actually crops | stash | `## 6. Images` |
| Treating a "portrait" section **without a portrait** — geometry kept, no face invented | dispatch | `## 11. The portrait section` |
| Local photographs only, zero remote image | mosa | `### 6.1 Framing, decided after looking at the four files` |

Thirty-seven procedures. Section titles are cited by their opening words; search on the
number and the first words, not an exact string. Every file in this folder is in English.

**Two traps:**

- **`clip-path` is applied *after* `filter`.** A blur and a clip on the same element: the
  clip re-cuts the blur at a razor edge. Blur the parent and clip the child, or drop the
  clip (`stripe § 1.3`).
- **`object-fit: cover` on a source wider than its frame crops in height only**; a shift
  along X is a silent no-op (`stash § 6`). Read both aspect ratios before choosing the axis.

---

## Traps documented here, worth reading before you start

- **`opacity:0` / `0.001` + `transform` in a scraped page is an animation's initial
  state, not the design.** Reproduce it as a resting style and the element stays invisible
  forever. → `fora § 1`, 243 occurrences in that one source.
- **On a page that holds without images, the exact length of a title drives line breaks
  and vertical rhythm.** → `supercommon § 1`
- **A scraped Next.js/RSC export is mostly script payload**; byte counts measure nothing.
  → `cursor § 8`
- **Where a source hides its real values** — inline, in a preset, in a variant.
  → `endlesstools § 6 bis`
- **What each reference deliberately does NOT reproduce**, and why — every file has this
  section; read it before assuming a gap is an oversight.

---

## Network dependency — what degrades offline

Distinct absolute URLs in each folder's `index.html`, `styles.css` and `motion*.js`.

| Folder | Remote URLs | Local images | Typefaces |
|---|---|---|---|
| reve | 104 | 0 | 4 woff2 from `app.reve.com` |
| endlesstools | 78 | 0 | Inter, `rsms.me` |
| harness | 63 | 0 | 5 woff2 from `cdn.prod.website-files.com` |
| umbrel | 47 | 0 | Inter, Google Fonts |
| fora | 35 | 0 | Inter, Google Fonts |
| cursor | 28 | 0 | none — system stack |
| mainframe | 23 | 0 | Inter, Google Fonts |
| linear | 20 | 0 | Inter, Google Fonts |
| xai | 19 | 0 | Geist, Google Fonts |
| supercommon | 11 | 0 | Inter, Google Fonts |
| stash | **3** | **6 `.webp`** | Geist + Instrument Serif, Google Fonts |
| mosa | **3** | **4 `.webp`** | Geist + Geist Mono, Google Fonts |
| parley | **3** | **4 `.webp`** | Public Sans + Instrument Serif + JetBrains Mono, Google Fonts |
| dispatch | **3** | **4 `.webp`** | Geist + Geist Mono + Instrument Serif, Google Fonts |
| stripe | **3** | **4 `.webp`** | Inter, Google Fonts |

The five recent folders survive offline with one loss, the webfont; their photographs,
crops and scrims all resolve. The first ten need the network for images, and `harness` and
`reve` lose their typography first (third-party CDN, `font-display: swap`). The values
survive regardless in `tokens-*.md` and `design-system.md`.

**Typefaces.** A typeface a studied reference ships may be used, except `Inter` (and the
rest of the hard-forbidden tier): `fora-recode` and `umbrel-recode` ship Inter, so use a
non-banned grotesk there. Stated once in `../../../design-method/SKILL.md` §Reference study.

---

## Conventions inside `tokens-*.md`

| Marker | Meaning |
|---|---|
| `[measured]` | value read in the source or measured on the render |
| `[decided]` | judgment call by the rebuilder, justified on the line |
| `[estimated]` | reconstructed value — the source does not carry it explicitly |

These three markers appear identically in the `.md` files and in the comments of
`styles.css`, `index.html` and `motion*.js`. Treat them as identifiers: change them
everywhere at once or not at all.
