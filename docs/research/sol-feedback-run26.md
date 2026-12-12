# Sol feedback — run 26 (design-expert 2.1.72, three subjects)

Date: 2026-12-09. Interview: `codex exec -s read-only` in `site-test-26a`, neutral wording,
covering runs 26a (bakery), 26b (invoicing SaaS), 26c (ceramics). All three ended at
`Premium: no` after 6 rounds.

Measured with check 19 at 1440 (served `dist/` or root): h1 = 72px on all three (the
ceiling exactly), h2 61.6 / 56 / 64px; refs fiduplex h1 48px, krazmail h1 69px. The
heading pixels already exceed the refs: "small display" is the hero composition (boxed,
not full-bleed, headline subordinate to an empty panel), not the type token.

## Question (verbatim)

You built three sites with the design-expert agent and its skills: this folder (a bakery), ../site-test-26b (an invoicing SaaS) and ../site-test-26c (a ceramics studio). Look at each capture-home-1440.png (use view_image) and at the reference captures in the plugin folder skills/design-method/references/claude-judge-refs/ (krazmail-home-1440.png, fiduplex-home-1440.png). Read the last design-process/04-review-*/claude.txt of each site.

The judge said Premium: no after 6 rounds on all three. Four things are common to them:

1. Display scale: the h1 and h2 are small next to the references, and the hero does not dominate the first viewport (for example a headline small inside an empty dark panel, or the name set inside a box).
2. Every section sits in one boxed container width: no full-bleed break, no scale jump between sections, no overlap or depth.
3. One artefact restated across many sections (in the SaaS, the same invoice six times), while the product itself (its real interface) is never shown; the references show the product's own windows.
4. When the last verdict was Premium: no, the final message of the run opened with "the site can be viewed locally" instead of a first line saying the work was not delivered.

Please answer plainly, from your own experience of these runs:

1. For each of the four, which exact lines of the design-expert agent file, of its skills, or of the ai-pilot lead-orchestration skill led you there? Quote each line with its file path. Say "none" when it came from your own defaults.
2. For item 4: which text decides the first line of the final message, and why did it not say "not delivered"?
3. For each of the four, one sentence: what instruction would have made you do what the references do?

Read only; do not change any file.

## Answer (verbatim)

I opened all five captures and read the round-six reviews for [La Grigne](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-26a/design-process/04-review-6/claude.txt:28), [Facturo](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-26b/previews/design-process/04-review-6/claude.txt:29), and [Argile & Feu](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-26c/argile-et-feu/design-process/04-review-6/claude.txt:31). All three ended at `Premium: no`. No files changed.

1. **Display scale.** [design-review/references/pre-flight-checklist.md:551](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.72/skills/design-review/references/pre-flight-checklist.md:551) sets `1440: { h1: [72, 5.1], h2: [66, 4.8], h3: [56, 4.1] }`; [agents/design-expert.toml:218](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.72/agents/design-expert.toml:218) says “lower the failing heading's size token.” All three H1s hit the 72 px ceiling; H2s were 61.6, 56 and 64 px. That explains the size limit, not the weak composition: **none** told us to put the title in a box or leave it visually subordinate. Facturo’s own [plan.md:51](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-26b/previews/design-process/plan.md:51) explicitly chose “display moyen.”
   **Instruction:** At 1440 px, compare the first viewport and key section headings against the references at the same scale, and reject any composition where the headline and main visual don’t command the opening, even if Check 19 passes.
2. **Boxed sections. None.** That was our layout default, not the rule. [taste-first/SKILL.md:142](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.72/skills/taste-first/SKILL.md:142) requires “≥ 6 distinct section layouts,” and the [judge prompt:37](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.72/skills/design-method/references/claude-judge-prompt.md:37) calls out “one width, padding and box for all”; [line 40](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.72/skills/design-method/references/claude-judge-prompt.md:40) calls out missing “full-bleed breaks or depth.” There were edge-to-edge backgrounds and isolated overlaps, but most of the content still sat in inset modules.
   **Instruction:** Make the content itself break the grid: alternate a narrow reading section with a genuinely full-bleed subject, make a visible jump in scale, and let one real element cross a section boundary.
3. **Artefact instead of product.** [taste-first/SKILL.md:129](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.72/skills/taste-first/SKILL.md:129) asks for a “designed object built in HTML/CSS from the subject's real artefacts” and [line 133](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.72/skills/taste-first/SKILL.md:133) says “a product is never drawn.” That wording favors a fallback like paper when no screen is supplied; Facturo’s [plan.md:54](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-26b/previews/design-process/plan.md:54) records that exact substitution. But it wasn’t a ban on software UI: [agents/design-expert.toml:185](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.72/agents/design-expert.toml:185) explicitly counts a drawn product interface as one object. As for repeating the invoice six times: **none**. The [winning sketch](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-26b/previews/design-process/02-sketches-claude.txt:7) explicitly warned against stamping the same frame on every section.
   **Instruction:** Put the actual software interface in the hero, show a different verified workflow or product state in each feature section, and treat missing UI as missing evidence—not permission to substitute the same output document throughout.
4. **Final first line. None** told us to lead with the preview. [lead-orchestration/SKILL.md:185](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/ai-pilot/1.2.76/skills/lead-orchestration/SKILL.md:185) decides it: “Line 1 is the answer (done / not done / blocked); a failed or unrun delivery gate makes it `NOT DELIVERED — {cause}`, before any preview.” [design-method/SKILL.md:286](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.72/skills/design-method/SKILL.md:286) supplies the exact cause: `NOT DELIVERED — Claude verdict Premium: no after 6 rounds`. The leads knew the gate had failed in [all](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-26a.log:7683) [three](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-26b.log:8688) [runs](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-26c.log:10025). We put what worked locally ahead of whether the work met the delivery bar. That was a reporting error, not a missing instruction.
   **Instruction:** Set the first line directly from the delivery verdict: if round six is `Premium: no`, print `NOT DELIVERED — Claude verdict Premium: no after 6 rounds` before any preview link or passing technical check.