---
name: audience-research
description: Where to find what customers really say, how to sort and count it, and the questions for a short customer call
when-to-use: Building the customer block or a persona, finding the words, triggers and objections of buyers
---

# Audience Research

Verified: 2026-12-12 | Refresh: 90d | Sources: https://www.nngroup.com/articles/persona-types/, https://www.nngroup.com/articles/synthetic-users/, https://github.com/superdesigndev/treg (`src/treg/catalog/`)

## Where to look, in order

| Source | Good for | Bias to remember |
|---|---|---|
| Customer calls, notes from the shop | Trigger, alternatives, real decision | Few people, polite answers |
| Messages and questions received | Brakes before buying | Only those who wrote |
| The business's own reviews | Results, words, pleasant surprises | The very happy and the very angry |
| Order export | What sells, when, what comes back | Says what, not why |
| Comments under own posts and ads | Misunderstandings, objections | Includes people who will never buy |
| Reviews of competitors | Unmet needs | Other product, other price |
| Forums, public groups | Language, alternatives | May not be in the right country |
| Published surveys | Size of a trend | Check who paid, when, how many people |

### Through connected accounts

Starting points in the Treg catalog; read the inputs and the price with `catalog_get` before calling. Reads on the user's connected accounts are not billed.

| Read | Tool id |
|---|---|
| Comments under an Instagram post | `instagram.instagram.post.comments` |
| Comments under a Facebook Page post | `facebook.x.post-comments` |
| Comments under a YouTube video | `youtube.youtube.video.comments` |
| Google Business reviews | `google-business-profile.reviews` |

Comments under someone else's posts come from paid third-party scrapers. Use them when the request needs it, and label them "third-party data". No connection: ask for an export, or read public pages with `browser_fetch`.

## Sort

1. Collect the text with its source, date, rating and country. Leave the author's name out.
2. Put each passage in one box: **trigger**, **wanted result**, **brake**, **alternative**, **proof that convinced**, **surprise**.
3. Group passages that say the same thing. Name the group with a customer's words.
4. Count distinct people, not passages. Write "9 of 31 reviews, January to November 2026".
5. Look for what contradicts the group, and keep it.
6. Separate buyers from commenters. If they disagree, buyers decide the message.

Read everything when there are up to a few hundred texts. Beyond that, take a sample spread over dates and ratings, and say so. Never count only the texts that suit the idea.

## A short customer call

Fifteen minutes, recent buyers, made by the owner or the team. Ask about what they did, not what they think they would do.

1. What was going on when you started looking for this?
2. What else did you consider, or try?
3. What nearly made you give up?
4. What made you decide, that day?
5. How would you describe it to a friend?
6. What changed since?

Ask permission to take notes, and a separate permission to quote in an ad. Include one or two people who did not buy: they know the brakes.

## From answers to a message

| Found | Used for |
|---|---|
| Trigger | Targeting, date, first seconds of a video |
| Wanted result, in their words | Headline |
| Brake | Answer in the ad, the page or the reply policy |
| Alternative | Comparison, positioning |
| Convincing proof | The proof to show first |

A quote guides the writing freely. Published as a testimonial, it needs the person's agreement: `marketing-compliance`.
