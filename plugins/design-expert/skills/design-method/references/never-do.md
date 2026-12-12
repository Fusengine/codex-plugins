---
name: never-do
description: "Canonical never-do list (design and code) and the reference bar. MUST be read before generating any UI and re-checked at design-review before any done claim, in every lane including taste-first."
---

# Never Do — design and code errors that make a page read as "horrible"

Grounding: owner verdicts, Codex runs T10 (N1-N18), T11 (N19), 46-47 (N8). This file is the **canonical home** of the list and the reference bar; other
files point here, never restate it.

**When it is read (MUST).**
1. **Before generating** — before the first line of HTML/CSS/tokens, in every lane,
   `taste-first` included. Copy the rule numbers that apply into the plan, one line each.
2. **At review** — `design-review` re-checks every rule on the captures and the code
   (`review-procedure.md` item 8c). A hit is a finding at the severity below; P0/P1 = not
   done.

## The list

| # | Never | How it shows in the design | How it shows in the code / check | Sev. |
|---|---|---|---|---|
| N1 | **Dump a comparative or multi-source result per source.** | The user has to diff rows by eye; identical answers repeated N times; no verdict. | One row per source rendered in arrival order; no grouping key; values not sorted. Fix: compute the verdict (agree / diverge / partial) first, group sources by identical answer, sort values stably, mark the outlier. | P0 |
| N2 | **Let a title or decoration outweigh the primary action of a single-purpose tool.** | Squint test: the largest, darkest object above the fold is a slogan, not the input/command bar. | Display `font-size` on the H1 far above the input's size; input is a thin outlined box. Fix: the input/command bar is the focal block (largest + highest contrast); the headline is a short value line. | P0 |
| N3 | **Ship a visual that carries no data in the current state, or only duplicates data shown elsewhere.** | A map, chart or illustration that is decorative before use and redundant after. | Markers/series not bound to the result model; same values printed in the table. Fix: the visual encodes the user's result (group, value, divergence) and stays readable at every breakpoint, or it is cut. | P1 |
| N4 | **Ship an empty pre-use state.** | Below the input, only empty containers ("Run a check to see results"). | Result component rendered only after the first response. Fix: render the real result component with a live or plausible concrete sample (no "example" label) before first input. | P1 |
| N5 | **Take the category's first reflex for palette, typeface or ornament.** | Anyone could guess the look from the category (dotted world map on navy, mint-on-forest "trust" green, mono micro-labels, arrow glyphs, Inter by default). | Tokens match a first-order cluster of `design-method` §AI-slop test. Fix: rework the Design Read until the answer is not obvious from the category. | P1 |
| N6 | **Invert the theme for a single section.** | A dark slab dropped into a light page (or the reverse) reads as two templates stitched together. | One section with its own background ladder outside the theme tokens. Allowed only when the dark object is a depicted dark object (terminal, device, screen). `pre-flight-checklist.md` theme-lock check is the mechanical companion. | P1 |
| N7 | **Deliver a single theme without an owner lock.** | Light and dark captures are identical. | No `prefers-color-scheme` (or theme-class) token set; one `theme-color`. Fix: both themes designed, each with its own surface ladder and elevation; identical light/dark captures = fail. | P1 |
| N8 | **Set section headings at display size, split any heading in two voices, or multiply micro text.** | A heading cut into a roman line + an italic or accent-colour line (AI tell); display straight to body; tiny grey lines. | At 1440, h2 > 40px or hero h1 > 80px (`design-system/references/fluid-typography.md` h2 40, h1 56, display 80; the fifteen refs measure h2 median 42, h1 median 56); a roman/italic or accent-colour split on any heading, hero included; ≥2 sizes under body. Fix: one scale governs every string. | P1 |
| N9 | **Leave loading, partial or error states as a status sentence.** | A button label and a line of text are the only feedback; results jump in. | No skeleton, no per-source pending/answered/failed state, errors only in a status string. Fix: each source shows pending → answered/failed inside the result component, streaming visibly. | P2 |
| N10 | **Shrink the desktop composition to mobile.** | A 3-column table and a map strip squeezed to 390px. | Same markup with only `font-size`/width reductions at the mobile breakpoint. Fix: compose mobile separately (stacked groups, compact strip instead of a map). | P2 |
| N11 | **Treat "design-expert consulted" as "design-expert executed".** | A page styled by an executor that never ran Gate 0 or `design-review`. | UI files (`*.html`, `*.css`, component markup) written without the Gate 0 artefacts and the review output attached. Fix: the visual layer is written by the design-expert method, or the deliverable carries its locked Gate 0 + review artefacts; otherwise it is not done. | P0 |
| N12 | **Self-certify a visual ("clean", "polished") without the reference bar.** | Done claimed from the build's own screenshots alone. | No side-by-side capture set against the references below. Fix: run the reference bar. | P0 |
| N13 | **Repeat an identical result row by row, even under a consensus badge.** | N rows carry the same value; a "results agree" badge sits on top of the full dump, so the eye still scans every row. | One `<tr>` per source with no aggregation step; the consensus flag is computed but not used to collapse. Fix: lead with a consensus summary (the shared value + `n/N` count), then show **only the divergent rows**; full per-source detail is collapsed (disclosure) and opens on demand. Inside a row, multi-value answers keep one stable sort order. | P0 |
| N14 | **Keep a column whose value is identical on every row.** | A status column showing the same badge on all rows: visual noise, zero information. | Column rendered unconditionally whatever its cardinality. Fix: a column with a single distinct value is removed and stated once in the summary; only exceptions (failed, empty, pending, outlier) get a badge. | P1 |
| N15 | **Drop one dark card into a light page (or the reverse).** | One panel in the inverse theme reads as a second template stitched in. | A component with its own hard-coded background outside the theme tokens. Allowed only when that panel is the **signature element stated in the brief** (Gate 0 artefact 2) or a depicted dark object (N6); otherwise it follows the page theme in light and dark. | P1 |
| N16 | **Show a decorative visual (map, chart) before first use.** | At first paint the visual is an empty or ornamental frame: dots, a legend for states that do not exist yet. | Visual bound to the result model only after the first response. Fix: from the first paint it renders real or plausible concrete data (no visible "example" label), in the same encoding as the live result; otherwise it is not rendered until it has data (N3). | P1 |
| N17 | **Leave the results area empty before first use.** | A blank or placeholder container where the output will appear. | Result component mounted only on response. Fix: render a plausible result in the real result component, unlabelled; a guided empty state (what will appear, the one action to get it) only where none can be shown (private data). Single-purpose tool: N4 applies. | P1 |
| N18 | **Say "done" without re-reading this list against your own screenshots.** | Done claimed while a rule above is visibly broken in the capture. | Report has no never-do ledger. Fix: before any done claim, the executor re-reads this file against its own captures (light + dark, desktop + mobile) and lists **every rule N1-N19 as `pass` / `fail` / `n/a`** with the capture path in its report; any P0/P1 `fail` means not done. | P0 |
| N19 | **Hand-make the icon set or the component kit on a web stack.** | Icons drawn one by one (inconsistent stroke, size, optical weight); buttons, inputs, dialogs and tables rebuilt from scratch with uneven states and focus. | On Vite, Next.js, Astro, TanStack Start, Laravel + Inertia React (marketing and landing sites included) or any web-app frontend: inline `<svg>` icon paths or a custom icon sprite; component markup with no `components.json` / shadcn components; or a shadcn component forked/rewritten internally, or a home-made kit run beside it. Identity comes from tokens / CSS variables, `cva` variants, composition and shadcn blocks, never from distorting the components. Fix: shadcn/ui components (`npx shadcn@latest init -t next\|vite\|start\|react-router\|laravel\|astro`, then `add`; shadcn MCP for the registry) + Lucide icons from the stack's package (`lucide-react` in React, `@lucide/astro` in `.astro` files, `lucide` in vanilla JS); restyle through tokens, never re-implement. Canonical rule: `design-web/SKILL.md` §Component kit and icons. Exempt: plain static HTML pages and mobile mockups. Brand marks and logos are not icons. | P1 |

Copy bans (em dash, category-restating headline) stay canonical in `design-method`
§Absolute bans and `ux-copy`; not restated here.

## The reference bar — fixed by the owner, compared before done

**Gate 0, artefact 3.** The bar is **krazmail.app + fiduplex.ch**, stored captures
`ref-bar/{krazmail,fiduplex}-home-{1440,390}.png` beside this file. No designer or judge
picks references; an owner-named one is added and wins. Record `Reference bar: krazmail.app, fiduplex.ch{, owner-named}`.

**Before done (`design-review` 8c, every round judge).** Build beside the captures at the
**same viewports**, **section by section** (first screen, primary content, states,
mobile). For each section write `better / equal / worse` + one line why. A block
kind the bar carries (prices, product in use, practical facts, proof the brief gives)
with no subject counterpart counts `worse`, as do fewer sections than the bar and a page
with no scroll reveal; only a block the owner's words exclude never does (a missing fact
is drafted, `<!-- mock -->`). Every round judge gets the bar captures; its verdict names
each capture file compared and rules depth, motion and N8 before any pass line, else it
is a fail. **Any `worse` = not done** — fix it in the loop or report an open P1.

## Reconciliation with `taste-first` (it bans lift and lookalike tests)

No conflict: those tests ask "confusable with a competitor?" (**never copy a reference's
structure, flow or look** holds in every lane); the bar asks "is each section at least as
good?", a **quality floor**, never a design source,
**required inside taste-first Promotion Checkpoint 2**, never shown at Checkpoint 1.
