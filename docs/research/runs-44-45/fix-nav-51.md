# fix-nav-51 — mobile header wraps nav links under the logo

Status: DONE (2026-12-11)

## Measured defect
- 390px capture `scratchpad/nav51/before-50a.png`: logo, then Accueil / Produits / Contact wrapped on a 2nd row; CTA hidden (`site-test-50a/adaptive.css:5-7`). 50c same shape.
- 50b: logo + one `<details>` "Menu" (`site-test-50b/index.html:18-31`), `check-50b-closed.png`.
- 15 refs at 390px (`nav51/refs-0.png`, `refs-1.png`): every header is one row; none wraps links under the logo. 7 use a menu control, others keep 1-2 actions on the row.

## Cause
- `design-method/SKILL.md:419-422` (Non-negotiable floor) said only "responsive behavior" — nothing defined the mobile header.
- `design-review/references/review-procedure.md:85-87` (item 10) checked only that a menu control toggles — passes vacuously when there is no menu (50a/50c).
- `design-web/references/templates/responsive-mobile-nav.md` Pattern 3 (marketing): JS-only button, no `aria-expanded`, `max-height` transition.

## Edits (before → after)
- `design-method/SKILL.md:419-423` — floor now: mobile header on one row like all fifteen refs, never links wrapped under the logo; what does not fit (links, a 2nd action) moves into one `<details>` menu, never dropped.
- `review-procedure.md:85-87` — "Mobile nav functionality … burger wired to no handler" → "Mobile header — capture at 390px closed, then opened by keyboard: one row, menu toggles, focus visible. A wrapped link row, a lost CTA or a dead burger blocks."
- `design-review/SKILL.md:85` — "mobile nav functionality" → "mobile header (one row, working menu)".
- `responsive-mobile-nav.md` Pattern 3 — React/max-height recipe → static `<details>` header (one row, no-JS, CTA inside menu).
- Version design-expert 2.1.96 → 2.1.97 (`.codex-plugin/plugin.json`, `.agents/plugins/marketplace.json`).

## Bytes (4 skill files)
| | before | after |
|---|---|---|
| total | 69399 | 69294 (−105) |

## Proof
- `bun test --path-ignore-patterns 'docs/research/**'`: 371 pass, 0 fail.
- `bunx tsc --noEmit`: exit 0.
- Challenger: REFUTED on first wording ("as in all fifteen refs … ≤1 CTA" was false: mainframe/parley/harness keep actions on the row without a menu). Resolved with its recommended wording (one row + overflow into `<details>`), which also closes the no-JS hole it raised.

## Not verified
- Open-state capture of 50b (session viewport stayed desktop; `<summary>` had no bounding box).
- No regenerated run proving the new floor changes the output (no run in scope).
- `.toml` agents untouched; no toml change needed.
