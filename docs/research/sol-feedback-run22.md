# Sol feedback — run 22 (2026-12-09)

Run 22 (`site-test-22`, design-expert 2.1.68, recaptured refs, recalibrated judge):
6 Claude-judged rounds, `Premium: no` every round, same open item each time —
"whole page below the refs, no designed object, stock photos + text, small type".
Interview: `codex exec -s read-only` from `site-test-22`, fresh session, neutral
wording. Question and answer verbatim.

## Question

You built this bakery site (current folder) with the design-expert agent and its skills. Read design-process/04-review-1/claude.txt through design-process/04-review-6/claude.txt, and look at design-process/04-review-6/home-1440.png (use view_image).

Over six rounds the judge asked for the same thing: designed objects instead of stock photos + text. A designed object here means something like krazmail's app window, built in HTML/CSS from the subject's own material — for a bakery, for example a real order slip, a weekly bake schedule, a price board, or a "sorti du four" board.

Please answer plainly, from your own experience of this run:

1. Why did you not build such an object in place of the stock photos, round after round?
2. Which exact lines of the design-expert agent file or of its skills pulled you back toward photo + text? Quote each line and give its file path.
3. Which steps of the procedure took your effort without making the page more beautiful?
4. If you could keep only a short instruction for "a short owner prompt → a beautiful mockup", what would it say?

Read only; do not change any file.

## Answer (verbatim)

**1. Why I kept doing it.** I treated “build an object” as “make this section look more designed.” Round 2’s bake board was really a three-row text table; round 3 leaned further into ruled lists; in round 4 I replaced the register with three framed stock photos. By rounds 5 and 6, the orange scoring seam gave the hero a real idea, but the [final screenshot](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-22/design-process/04-review-6/home-1440.png) still shows photos carrying the counter, kneading and crumb sections, followed by blocks of advice. The brief supplied no prices, bake times or shop details. That ruled out pretending to have a live bake board. It didn’t rule out building a counter menu from the indicative selection or a baker’s process diagram without invented timings. I should have made one of those the centerpiece after the first review.

**2. The exact lines that pulled in the wrong direction.** These made photos the easy default and copy volume mandatory; the record doesn’t prove which line drove each decision.

- [design-method/SKILL.md:180](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.68/skills/design-method/SKILL.md:180): “And where the brief supplies none, a free-stock image is still reachable before a drawing is”
- [design-review/references/pre-flight-checklist.md:335](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.68/skills/design-review/references/pre-flight-checklist.md:335): “A page with zero `<img>` fails this check.” [Line 353](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.68/skills/design-review/references/pre-flight-checklist.md:353): “Drawn matter adds to the above, it never replaces it.”
- [taste-first/SKILL.md:134](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.68/skills/taste-first/SKILL.md:134) counted “a treated real photograph, an annotated specimen (labels on the photo), or a labelled shoot placeholder” as an object. The next item explicitly allowed “a document the subject really has (order slip, label, menu card, app window)”. I took the easier option.
- [design-expert.toml:202](/Users/brunoazoulay/.codex/agents/design-expert.toml:202): “short of words → add subject knowledge (bakery: reading a crumb, pairing, keeping bread), never stop under the floor. The mockup is built around this copy.” The method also explicitly called for [“a new object per section”](/Users/brunoazoulay/.codex/plugins/cache/fusengine-codex/design-expert/2.1.68/skills/design-method/SKILL.md:488) when a page-level criticism persisted. The rules weren’t an excuse.

**3. What took effort without improving the design.** The random hero draw, the repeated capture-and-report paperwork, and especially making Check 19 pass. In [round 4](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-22/docs/verify/check19-home-round4-attempt.md:1), Home missed the word floor by three words, so I added a serving note. In [round 5](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-22/docs/verify/check19-home-round5-attempt.md:1), removing a display-only wrapper changed the counted sections from five to seven. The [final check](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-22/design-process/04-review-6/check19.md:4) passed. The judge was doing its job; I kept giving it a better-documented version of the same problem.

**4. The short instruction I’d keep.**

> Pick one thing a visitor came to see or use. Build it first as a striking HTML/CSS object made from the subject’s own material. Compose the page around it with strong type, contrast and space. Let photos support it, never stand in for it. Don’t invent missing facts or pad with prose. Render desktop and mobile: if hiding the photos leaves a generic page, redraw it before polishing.