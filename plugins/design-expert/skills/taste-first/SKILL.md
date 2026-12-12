---
name: taste-first
description: "Autonomous art-direction workflow for brand register generate and redesign moves. Use when: creating or rebuilding a brand/marketing surface from a sufficient brief and real assets. Do NOT use for: product UI, audits, refinement moves, or mobile product mockups."
---

# Taste First

This is the sole creative authority for `register: brand` combined with `move: generate`
or `move: redesign`. One named art director owns the complete chain:
thesis, asset transformation, desktop/mobile first frames, and implementation.
The owner's latest verdict is ground truth. An owner rejection immediately invalidates
any earlier `PASS`; record it as `BLOCK` and failure without defending or rationalizing it.

## Enter the lane

1. Confirm both route labels. Owner labels are ground truth.
2. If the register is not `brand`, or the move is not `generate`/`redesign`, stop and
   return to `design-method`.
3. Create `.harness/apex/taste-first.json` as the first task artifact:

```json
{
  "lane": "taste-first",
  "register": "brand",
  "move": "generate",
  "firstFrameLocked": false,
  "active": true,
  "ownerAgentId": "<current design agent id>"
}
```

Use `"redesign"` when applicable. The marker activates the hook bypass for obsolete
pre-lock inspiration, design-system, Gemini, and legacy design-skill gates. Read the
design agent id from the runtime context or active-agent state; never guess or reuse one.
4. Read the brief (the owner's words only, `../design-method/SKILL.md` Gate 0: an agent's
   suggestion is never a requirement or ban), the redesigned surface and every asset; no
   questionnaire, one question only when a missing fact would change the result.
5. **Before the thesis and the first frame, study the reference templates:** run
   `../design-method/SKILL.md` §Reference study (read only that section:
   `sed -n '/^## Reference study/,/^## Design Read/p'`) — pick the 2-3 nearest of the
   fifteen `../design-web/references/refs-design/*-recode/`, open each render, read its
   `index.html` and `styles.css`, write the 3-5 lines of what you take. They set the level
   the frames must reach; they are inspiration, never copied (its quota and Lookalike
   line do not bind here). Apart from them, before the
   first frame is locked, do not load sibling creative workflows, pattern banks,
   design-system defaults, inspiration quotas, or move procedures.
6. **Exception, MUST read before the first frame:** `../design-method/references/never-do.md`.
   A list of errors (N1-N19), not a creative workflow; it binds this lane as it binds
   `design-method`. The sections it points to are opened only to check a suspected hit,
   never to pick a direction. Record the reference
   bar it defines (krazmail + fiduplex stored captures, plus any owner-named) now; it is used only at Promotion Checkpoint 2.

## Art-direction work

With the references studied, write one positive visual thesis: the intended experience
and the compositional logic, a working instruction, not a menu for the owner.

Name the single dominant visual device before rendering and complete one working line:
`Dominant device: [device]; it earns its area and complexity by [specific gain].`

Transform the real assets into the visual system. If placing a rectangular image in a
rectangle produces a flat result, materially transform it through one or more of:
crop, mask, segmentation, cutout, composite, depth planes, or connective material that
crosses asset and layout boundaries. Opacity changes and gradients alone do not count as
material transformation.

Render actual desktop and mobile first frames. They must demonstrate the thesis with real
assets and representative copy. A text description, wireframe, moodboard, or component
inventory is not first-frame evidence.

## Promotion Checkpoint 1: absolute first-frame evidence

Present the desktop and mobile first frames against absolute criteria:

- the unchanged owner brief and explicit constraints are visibly honored;
- the thesis is legible without an explanation;
- real assets are structurally integrated, not merely placed;
- desktop and mobile are intentional compositions, not one scaled layout;
- the dominant device passes the visual-cost test: it earns its area and complexity by
  improving hierarchy, brand meaning, and emotional authority. Mentally remove or
  simplify it; if the composition becomes more premium, legible, or distinctive, `BLOCK`;
- primary identity and copy remain composed and legible. Deliberate cropping may create
  tension, but it cannot read as accidentally clipped, broken, or dependent on layout
  overflow. Mobile must not use clipping as a substitute for composition;
- boldness feels inevitable to the thesis rather than detachable novelty. Technical or
  material transformation alone does not make a dominant device earned;
- no supplied owner label is contradicted; no never-do N8 hit.

The mandatory `challenger` is the independent critic inside this checkpoint. It receives
only the owner brief, explicit constraints, source assets, anonymous
first-frame renders, and the criteria above. It returns exactly `PASS` or `BLOCK`, with no
creative rationale: it may cite only observed evidence. It never receives self-audit,
move report, or implementation details, and it never proposes a direction.
When retesting a category the owner previously rejected, also provide the owner's latest
verdict, stripped of rationale or replacement direction.

On `BLOCK`, the art director revises the same owned concept or replaces it when the thesis
itself failed. The owner may override the verdict or any criterion. On `PASS` or owner
override, set `firstFrameLocked` to `true` in the marker and freeze the concept.

## Implementation

Implement the locked frames faithfully, then carry them down the page at the studied
references' depth (section count, content blocks, motion), never their sequence. Each
section holds a block the subject owns (price list, hours and address, booking, classes,
product in use); a fact the brief lacks is drafted plausible, marked `<!-- mock -->`
in HTML only, never dropped nor shown as unknown. FAQ only if the owner asks (`../design-method/references/register/brand.md`
§2); no visible line about the page's images, the site or the product's status. Motion at
`MOTION_INTENSITY` ≥ 3 per `../design-motion/SKILL.md`: every section below the fold
enters on a reveal varied by role (CSS `animation: x 1ms linear both;` then
`animation-timeline: view(); animation-range: entry 0% cover 30%`, inside `@supports (animation-timeline: view())` and
`prefers-reduced-motion: no-preference`, base state visible; JS only as `motion*.js`),
hover on links and cards, one subject motion. After lock, load only the platform, motion
and technical skills. Tokens: owner-fixed ones, else the locked frames within never-do N8.

Technical checks may fix accessibility, responsiveness, performance, semantics, code and
browser defects, never restyle the concept, add a visual device, replace the asset
treatment or reopen art direction; a conflict returns to the art director or owner.

## Promotion Checkpoint 2: fidelity and technical validation

Compare rendered desktop/mobile implementation screenshots with the locked first frames,
then run the repository's required technical checks. Promotion requires:

- no material regression in composition, hierarchy, typography, color, asset treatment,
  spacing, or responsive intent;
- owner constraints remain intact;
- accessibility, responsive behavior, runtime, console, lint, typecheck, tests, and build
  pass where applicable;
- no never-do hit at P0/P1 (`../design-method/references/never-do.md`), light and dark
  captures both designed and distinct unless the owner locked one theme;
- the reference bar: build and references captured at the same viewports, compared section
  by section; any `worse` section is a `BLOCK`;
- `perl -0pe 's/<!--.*?-->|<[^>]*>/\n/gs' $(find . -name '*.html' -not -path '*/node_modules/*') /dev/null | grep -iE "non (publi|renseign|fourni|annonc)|d.illustration|illustrati(f|ve)|exemple|fictif|à personnaliser|à confirmer|sur demande|générée?s?|not published" | grep -viE 'par exemple'`
  on the build (else each route's served HTML): any line is a `BLOCK`;
- remaining limitations are explicitly owner-accepted.

The mandatory `challenger` is the independent visual critic inside this checkpoint. It
receives only the owner brief, constraints, locked frames, final renders, the reference-bar
captures at the same viewports, and fidelity criteria (on a retest, also the owner's
latest verdict without rationale or replacement direction). A separate technical
validator receives only the implementation and technical evidence it needs. Each returns
`PASS` or `BLOCK` and may cite only observed evidence; neither receives rationale or
co-designs. The owner may override. Report completion only after a pass or explicit owner
override. Then set `active` to `false` in the marker so later unrelated design tasks
cannot inherit the bypass. Subagent cleanup also deactivates an active owned marker when
the task stops before this update.

## Failure handling

- Missing or unreadable required asset: stop and identify the exact asset.
- First-frame rendering unavailable: report blocked; prose is not substitute evidence.
- Optional design tool unavailable: implement directly.
- Technical check conflicts with the lock: keep the lock, escalate the narrow conflict.

## Forbidden

- No mandatory four-question brief when inputs are sufficient.
- No mandatory signature element, widget, focal quota, hero quota, pattern quota,
  competitor-lift test, lookalike test, or copy self-audit as an independent gate.
  The reference bar is none of these: a quality floor required inside Promotion
  Checkpoint 2, never at Checkpoint 1 nor as a design source
  (`../design-method/references/never-do.md` §Reconciliation).
- No candidate tournament, ablation, relative winner, or committee selection.
- No critic rationale, replacement direction, style prescription, or shared authorship.
- No additional promotion stage beyond the two defined here.
- No technical restyling after concept lock.
