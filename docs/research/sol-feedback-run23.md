# Sol feedback — run 23 (2026-12-09)

Run 23 (`site-test-23`, design-expert 2.1.69): 6 Claude-judged rounds, `Premium: no`
every round; from round 3 the judge asked to extend Home ("refs carry 8+ dense sections
of designed objects"); Home stayed at 2 sections, 1635 px at 1440. The hero
"Bon de comptoir" is the first real designed object. Interview: `codex exec -s
read-only` from `site-test-23`, fresh session, neutral wording. Question and answer verbatim.

## Question

You built this bakery site (current folder) with the design-expert agent and its skills. Read design-process/04-review-3/claude.txt through design-process/04-review-6/claude.txt, and look at capture-home-1440.png (use view_image).

From round 3 to round 6 the judge asked to extend Home: the references carry 8+ dense sections, each built around a designed object, and Home stayed at two sections (about 1,635 px at 1440).

Please answer plainly, from your own experience of this run:

1. Why did you not add sections to Home after the judge asked?
2. Which exact lines of the design-expert agent file or of its skills led you to keep Home at two sections (for example lines about scope, about when a new section is allowed, about cutting prose, about redrawing Home)? Quote each line and give its file path.
3. Your hero "Bon de comptoir" is a real designed object. What stopped you from building six or seven more objects of that kind for the other Home sections?
4. If you could keep only one short instruction about the size of Home, what would it say?

Read only; do not change any file.

## Answer (verbatim)

**1. Why I didn’t add sections.** I acted on “cut the filler” and didn’t act on “replace it with designed content.” After [round 3](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-23/design-process/04-review-3/verdict.md:39), I cut the glossary, availability notice and visit-status band. When [round 4](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-23/design-process/04-review-4/verdict.md:29) explicitly said to extend Home, I moved the remaining care tips to Products instead. [Rounds 5](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-23/design-process/04-review-5/verdict.md:31) and [6](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-23/design-process/04-review-6/verdict.md:32) kept polishing the ticket and crust panel. The [1440 × 1635 capture](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-23/capture-home-1440.png) shows the result: hero, crust panel, footer.

**2. Which lines.** No line required two sections, and the run notes don’t say which lines drove the decision. These are the closest exact lines, including the ones I failed to follow:

- **What earns a section** — [skills/design-method/references/register/brand.md:19](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.69/skills/design-method/references/register/brand.md:19): “If a section doesn't advance, complicate, prove, or pay off that claim, it doesn't belong on the page in that form.”
- **What to cut** — [skills/taste-first/SKILL.md:135](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.69/skills/taste-first/SKILL.md:135): “a section whose object only fills the slot is merged or cut.” [skills/ux-copy/references/writing-site-copy.md:33](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.69/skills/ux-copy/references/writing-site-copy.md:33): “A judge's ‘cut prose’ cuts running paragraphs by half — never moves the same paragraph into a panel (run 19).”
- **What the lock covers** — [skills/taste-first/SKILL.md:236](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.69/skills/taste-first/SKILL.md:236): “The lock binds technical checks only: a Claude `Premium: no` saying the signature is not visible or the default skeleton carries Home reopens the composition”.
- **What I should have done** — [agents/design-expert.toml:249](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.69/agents/design-expert.toml:249): “fix every `open:` item (a structural one redraws the Home wireframe)”. [skills/taste-first/SKILL.md:143](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.69/skills/taste-first/SKILL.md:143): “A marketing homepage shows **≥ 6 distinct section layouts**, and **no more than 2 sections share one shape**.”

**3. What stopped me.** The [brief](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-23/design-process/00-brief.md:3) lacked verified hours, prices, an address and shop photos. That ruled out publishing those as facts; it didn’t rule out a product-family board, a shaping diagram or a bread-care label. I treated the *Bon de comptoir* as a one-off instead of applying what made it work: it answered a visitor’s question and gave them something to do.

**4. One instruction.** Match the references’ depth: build at least eight useful Home sections, each anchored by a distinct bakery object, not filler.