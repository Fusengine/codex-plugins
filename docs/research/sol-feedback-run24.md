# Sol feedback — run 24 (design-expert 2.1.70)

Date: 2026-12-09. Interview: `codex exec -s read-only` in `site-test-24`, neutral wording.
Context: Home passed the 7-section floor, but after the hero (a counter menu card) the five
sections were ruled two-column text lists; the Claude judge wrote "tinted text boxes / ruled
label lists where refs show a crafted object per section" in all 6 rounds. Check 19 counted
those lists as objects (class names `*-ticket`, any filled box).

## Question (verbatim)

You built this bakery site (current folder) with the design-expert agent and its skills. Read the last design-process/04-review-*/claude.txt files, open index.html, and look at capture-home-1440.png (use view_image).

The hero is a designed object (the counter menu card). The five sections after it are ruled two-column text lists (label/value rows plus a link). In every round the judge wrote "tinted text boxes / ruled label lists where the references show a crafted object per section".

Please answer plainly, from your own experience of this run:

1. Why did each of those sections become a ruled list instead of an object like the hero card?
2. Which exact lines of the design-expert agent file or of its skills led you there (for example lines that name tables, lists, specs, label rows, cards or "objects" as acceptable, or lines about check 19 counting objects)? Quote each line and give its file path.
3. For the sections "Beurre entre les plis", "Le geste" and "Garder la croûte": what would a designed object built in HTML/CSS be for each, in one or two sentences each?
4. If you could keep only one short instruction defining a "designed object", what would it say?

Read only; do not change any file.

## Answer (verbatim)

**1. Why they became lists.** We designed the hero as a counter menu, but treated the other sections as copy to format. The hero also contains rows; the folded paper, gusset, and overlap with the bread photo make those rows read as a menu you could pick up. Below it, the [design plan](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-24/design-system.md:47) named five different forms, but the [HTML](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-24/index.html:53) and [capture](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-24/capture-home-1440.png) show where each collapsed: **Une miche** became serving notes in a beige side panel; **Beurre** became two product descriptions without the pastry sleeve; **Chocolat ou citron ?** reused the same list instead of making the fold organize the flavor choice; **Le geste** became a stock shaping photo beside a step rail that never shows the cut opening; **Garder la croûte** became two tips between rules instead of a cloth care label. By [round 5](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-24/design-process/04-review-5/verdict.md:40) we were explicitly “moved to unboxed text furniture”; [round 6](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-24/design-process/04-review-6/verdict.md:40) refined the hero fold and shortened the process copy, but didn’t replace that structure. All six reviews flagged the underlying problem; the [last judge](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-24/design-process/04-review-6/claude.txt:31) still saw one object. Missing prices and shop details explain some thin copy, not the repeated layout.

**2. The exact wording.** These are the lines that made the shortcut available—or explicitly ruled it out. The record doesn’t prove which line drove any individual choice.

- [skills/ux-copy/references/writing-site-copy.md:38](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/ux-copy/references/writing-site-copy.md:38) says “Give every section an object a reader scans in seconds,” then gives “Ruled list or table: name, 1–2 sentence description, price” for products [at line 43](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/ux-copy/references/writing-site-copy.md:43) and “Numbered stepper: step name, duration, 2 sentences” for process [at line 44](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/ux-copy/references/writing-site-copy.md:44). That’s the clearest place where a copy format reads like an object definition.
- [skills/design-method/references/body-sequence-bank.md:323](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/design-method/references/body-sequence-bank.md:323) offers “a price board or menu card: 5-8 named items, what each is made of, a price,” and [line 327](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/design-method/references/body-sequence-bank.md:327) offers “a bake schedule or process strip: 4-6 named steps with real durations (levain, proofing, baking).” But [line 314](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/design-method/references/body-sequence-bank.md:314) calls it “A topic list, never the page's order or layout.”
- [agents/design-expert.toml:177](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/agents/design-expert.toml:177) says “each section is a designed object built in HTML/CSS from the subject's real artefacts” and [line 181](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/agents/design-expert.toml:181) says “Prose and tints are never objects.” [skills/taste-first/SKILL.md:135](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/taste-first/SKILL.md:135) is even clearer: “Paragraphs, pairing guides, notes, text rows, text-only lists, FAQ text, boxed prose, equal bordered grids and qualitative comparison matrices are **never** objects.” So the rules didn’t require the result; we failed to apply that distinction.
- [skills/design-review/references/pre-flight-checklist.md:571](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/design-review/references/pre-flight-checklist.md:571) defines Check 19’s selector as `const OBJ = "svg, video, canvas, iframe, table, [class*=card], [class*=pill], [class*=chip], [class*=badge], [class*=ticket], [class*=mock], [class*=map]";`. [Line 576](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/design-review/references/pre-flight-checklist.md:576) says `if (e.matches(OBJ)) return true;`, and [line 578](~/.codex/plugins/cache/fusengine-codex/design-expert/2.1.70/skills/design-review/references/pre-flight-checklist.md:578) says “a filled box counts.” That lets a text-only `stage-ticket` qualify. The [final check](/private/tmp/claude-501/s/635742353094/scratchpad/site-test-24/design-process/04-review-6/check19.md:3) passed with six of seven sections counted as containing an object; four distinct shapes, with one used three times, was only `INFO`. The check missed the defect; it did not overrule the judge.

**3. What I’d build in HTML/CSS:**

- **Beurre entre les plis — an opened pastry sleeve.** One flap carries a small lamination diagram with alternating dough and butter layers; the other shows where the two chocolate batons sit. The captions point to those features instead of occupying interchangeable rows.
- **Le geste — a baker’s scoring guide.** Two aligned views show the same diagonal cut first as a narrow incision, then opening in the oven. Attach each caption to the cut itself so the object explains what *grigner* does.
- **Garder la croûte — a linen wrap with a tear-off freezer label.** Print the cool-then-wrap instruction on the fold, and put the slicing advice on a detachable-looking freezer strip with a blank date field. The two parts correspond to what you do with the loaf now and what you save for later.

**4. The one instruction I’d keep:** Build a recognizable artifact whose form helps the reader understand or use the section’s facts; if unrelated copy fits unchanged, it’s just a container.