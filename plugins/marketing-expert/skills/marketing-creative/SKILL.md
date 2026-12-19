---
name: marketing-creative
description: Use when writing or improving ads and social content - angles, hooks, captions, headlines, ad copy, video scripts, carousels, creative briefs, creative tests, tired ads - and whenever a size, duration, file weight, character limit or safe zone is needed for Meta, Instagram, TikTok, YouTube, LinkedIn or Google Ads; this is the plugin's only home for format specifications. Not for rendering a video (motion-expert), designing a page or visual (design-expert), interface copy ($design-expert:ux-copy), publishing (marketing-organic-social) or test statistics (marketing-measurement).
---

<objective>
Turns what customers say into ads and posts that stop the right person, say one true
thing and ask for one action, in a file each platform accepts, and tests them so that
the result teaches something.
</objective>

# Marketing Creative

## Agent Workflow

1. Read `marketing/context.md` (customer, voice, proofs, limits), the campaign's `brief.md` and the personas. No context: use what the request and the website give, and list what you assumed.
2. Ad account connected or export available: look at the ads already run, best and worst by cost per result, before writing new ones.
3. Open [platform-specs.md](references/platform-specs.md) for each placement. Past its refresh date, open the official page again.

Needed before writing: who, in what situation; the one thing to say; its proof; the action; the placement. If the proof is missing, say what is missing instead of writing the claim.

## Steps

1. **Angles.** Draw three to five from customer research, each on a different reason to act ([hooks.md](references/hooks.md)). One line each.
2. **Choose.** Keep two or three that differ really. Drop those without proof.
3. **Brief.** Fill [creative-brief.md](references/templates/creative-brief.md) when someone else films, designs or renders.
4. **Write.** Hooks first, several per angle, then the body, then the action ([copy-by-platform.md](references/copy-by-platform.md), [video-scripts.md](references/video-scripts.md)).
5. **Fit.** Count characters, duration, size, safe zone for each placement. The important words come before the cut.
6. **Check.** Rules below, then `marketing-compliance` for claims, rights and disclosure.
7. **Test.** Write what each version is meant to teach ([creative-testing.md](references/creative-testing.md)).

A request for one caption needs steps 4 to 6 only. A search ad has no hook or script: take the angles, then go to "Responsive search ads" in [copy-by-platform.md](references/copy-by-platform.md).

## What to change first on a weak ad

| Reading | Likely cause | First change |
|---|---|---|
| People do not stop | Opening image, first words | New hook on the same idea |
| They stop, then leave early | The hook promises something else, slow start | Cut to the point, show the product sooner |
| They watch, do not click | No reason to act, unclear offer | Offer and call to action |
| They click, do not buy | The page says something else, price, trust | Same words on the page: `marketing-landing-cro` |
| Used to work, cost rises while the audience stays the same | Seen too often | A new idea, not a new colour ([creative-testing.md](references/creative-testing.md)) |
| Good figures, no sales | Wrong people, or results counted badly | `marketing-tracking`, then the targeting |

Compare with the same account's other ads in the same placement, not with a figure read somewhere.

## Rules

1. **One ad, one idea, one action.**
2. **True and provable.** Each claim points to a proof of the context file. No invented review, figure, scarcity or before-and-after. What customers praise ("ready the same evening") becomes a promise once it is in an ad: use it as one only if the business confirms it can hold it every time.
3. **The customer's words** rather than the trade's. Read it aloud; if nobody would say it, rewrite it.
4. **Same promise everywhere**: image, text, button, page. TikTok's ad policy refuses an ad whose text, video and page do not match.
5. **Understandable without sound, better with it.** Captions on every spoken video, and a silent TikTok ad is refused.
6. **Nothing borrowed**: no music, image, face, brand or review without the right to use it in an ad.
7. **Limits come from the specs file**, never from memory.

## Handing over

| To make | Who | Give |
|---|---|---|
| A video or animated ad | `motion-expert` | [creative-brief.md](references/templates/creative-brief.md) and [script.md](references/templates/script.md) |
| A static visual or a page | `design-expert` | The creative brief |
| A filmed video | The user or a creator | The script, readable by someone who has never seen the brief |

You get back a file: check it against the specs and the script before anything goes out.

## What to tell the owner

Show the texts as they will appear, not a description. For each version: the idea in one line, the proof it relies on, where it runs. Say which one you would run first and why, what you need (photo, permission, figure), and what the test will decide.

## Reference Guide

| Topic | Reference | When to consult |
|---|---|---|
| **Angles and hooks** | [hooks.md](references/hooks.md) | Finding ideas, writing openings |
| **Copy** | [copy-by-platform.md](references/copy-by-platform.md) | Captions, headlines, Google Ads text |
| **Video** | [video-scripts.md](references/video-scripts.md) | Scripts, filming notes |
| **Tests and fatigue** | [creative-testing.md](references/creative-testing.md) | What to test, when to renew |
| **Specifications** | [platform-specs.md](references/platform-specs.md) | Sizes, durations, limits, safe zones |

| Template | Goes to |
|---|---|
| [creative-brief.md](references/templates/creative-brief.md) | `marketing/campaigns/<campaign>/creative-brief.md` |
| [script.md](references/templates/script.md) | `marketing/campaigns/<campaign>/scripts/<piece>.md` |
| [test-matrix.md](references/templates/test-matrix.md) | `marketing/campaigns/<campaign>/tests.md` |

Texts go in `marketing/campaigns/<campaign>/copy.md`, one heading per piece, in the language that will be published, so that the calendar can point to them.
