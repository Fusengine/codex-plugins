# External design skills vs "trop plat" (run 17) — 2026-12-08

Owner, on `site-test-17/design-process/04-review-3/home-1440.png`: « trop plat essaie
d'améliorer avec https://github.com/dickwu/apple-design-skill github.com/emilkowalski/skills
pour voir tu prend le meilleur de chacun ».

What "flat" is on that capture (opened, 1440 × 6292): one cream plane; every photo a
contained rectangle; every section a box placed beside or below the last; nothing overlaps,
nothing crosses a section edge, no surface rises; tints (beige panels) are the only relief.
Our skill already defined flatness as *background* relief only
(`design-web/references/premium-patterns/PATTERNS.md` §Flatness is banned) — run 17 met
that only with beige tints — no full-bleed photo, nothing crossing a section edge — and
stayed flat. The missing dimension is the z-axis, and the rule was a menu, not a step of
the wireframe.

Both repos are MIT (`LICENSE`: © 2026 Peilin Wu; © 2026 Emil Kowalski) — attribution line
added where text was adapted.

## dickwu/apple-design-skill (`SKILL.md`, `references/heritage.md`, `references/hig/*`)

Mostly an Apple HIG review skill for native apps (123 HIG pages). Its craft lens
(`SKILL.md` Lens 3) is the part that speaks to a marketing page.

| # | Technique (source) | Fixes flat? | Ours before this change |
|---|---|---|---|
| 1 | "Is it a template?" — warm cream + high-contrast serif + terracotta accent named as a generated look (`SKILL.md` Lens 3) | identity | **Have** — `design-method/SKILL.md:605` |
| 2 | Hero = big number over small label with gradient — a default (Lens 3) | identity | **Have** — `design-method/SKILL.md:567` |
| 3 | 01 / 02 / 03 markers on content that isn't a sequence (Lens 3) | structure | **Have** — `ux-copy/references/copy-self-audit.md:35`, `claude-judge-prompt.md` skeleton list |
| 4 | "Is the boldness spent in one place?" — one signature, everything around it quiet (Lens 3) | focus | Partly — `taste-first/SKILL.md:97` `Dominant device` → **ported** as a Step 4 instruction |
| 5 | "Remove one accessory" — ask what can go without loss (Lens 3) | clutter | **Missing → ported** `taste-first/references/generation-method.md:108` |
| 6 | Does structure encode information (numbering, eyebrows, dividers say something true) (Lens 3) | structure | **Have** — `design-web/references/layout-discipline.md:28` (fact-carrying chips only) |
| 7 | Few typefaces, weight + size carry hierarchy (Lens 3, `typography.md`) | type | Partly → merged into #E2 below |
| 8 | Materials / Liquid Glass only on the floating functional layer, never in content (`hig/materials.md`, `liquid-glass.md`) | depth | **Have** for native mockups — `design-ios/references/liquid-glass.md`; web side → merged into #E1 |

## emilkowalski/skills (`skills/apple-design`, `skills/emil-design-eng`, cheatsheets)

| # | Technique (source) | Fixes flat? | Ours before this change |
|---|---|---|---|
| E1 | Materials & depth: material weight encodes hierarchy, bigger surfaces read thicker (stronger blur + deeper shadow), bright 1px top edge, never stack two light translucent surfaces, scroll-edge fade instead of a 1px divider (`apple-design/SKILL.md` §12) | **depth** | Only "bigger surface = deeper, softer shadow" ported (`design-web/SKILL.md` step 4); the translucent-chrome rules target floating glass bars a showcase page does not have. The planes themselves (full-bleed photo, object overlapping the next block, type over a subject) are **our own rule**, pointing to `PATTERNS.md` §Flatness, which already listed "a rule or motif crossing section boundaries" (`PATTERNS.md:181`) and the full-bleed image section |
| E2 | Type: tracking size-specific (display negative, small text slightly positive), leading inverse to size, hierarchy from weight + size + leading as a set (`apple-design/SKILL.md` §15; `ui-cheatsheet.md` "-0.02em") | **type contrast** | Partly (negative tracking appears only as a ban on giant grotesk) → **ported** `design-web/SKILL.md:80-83` |
| E3 | `font-variant-numeric: tabular-nums` for changing figures (`ui-cheatsheet.md`) | craft | **Missing → ported** `design-web/SKILL.md:82` (prices, hours, figures) |
| E4 | Strong custom easings `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` etc., never `ease-in` on UI (`emil-design-eng/SKILL.md` "What easing") | motion | **Have** — `design-motion/references/motion-tokens.md:17` (already attributed), `design-review/references/motion-verdict.md:28` |
| E5 | Never animate from `scale(0)`; start 0.9-0.97 + opacity (`emil-design-eng`) | motion | **Have** — `design-motion/references/motion-physics.md:12` |
| E6 | Origin-aware popovers (`transform-origin` at trigger) (`emil-design-eng`, `apple-design` §7) | motion | **Have** — `motion-physics.md:21` |
| E7 | `@starting-style` entries, blur to mask crossfades, clip-path reveals on scroll (`emil-design-eng`) | motion / image reveal | **Have** — `motion-physics.md:3`, `:43` |
| E8 | Springs: damping 1.0 default, bounce only after a momentum gesture (`apple-design` §4) | motion | **Have** — `design-motion/references/motion-tokens.md:35` |
| E9 | 3D transforms (`preserve-3d`, `rotateY`) for depth (`emil-design-eng` "3D transforms") | depth | Not ported — decorative orbit/flip effects; the real-photo planes of E1 serve a bakery page better and avoid "fake 3D" (`generation-method.md` Step 5) |
| E10 | Eased gradients (extra stops along a curve) to kill a fade's visible edge (`ui-cheatsheet.md`) | surface | Not ported — minor; a candidate for `design-motion` if a fade edge is ever flagged |

## Where Sol reads the ported lines

- Home structure time: `taste-first/references/generation-method.md` Step 4 — every
  wireframe block now carries its **plane** (what sits in front, what crosses a section
  edge), "every element on one plane" is in the GPT-default list to revise, then "spend the
  boldness in one place, remove one accessory".
- Generate time: `design-web/SKILL.md` step 4 (depth + type per size) and its anti-slop row
  "One plane".
- Self-check: `generation-method.md` Step 8 full-page hit "Home on one plane".
- Judge: `design-method/references/claude-judge-prompt.md` FINAL step 1 — depth (overlap,
  section-edge crossing, own plane vs one flat plane) and tracking/leading are named in the
  section-by-section comparison. Premium conditions unchanged.

Emil's motion craft was already ported before this mandate (`motion-tokens.md`,
`animation-glossary.md`, `motion-audit.md`, `motion-verdict.md`), so no motion text was
added.
