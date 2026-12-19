---
name: campaign-plan
description: How to choose the channel, the message, the offer and the phases of a campaign, size the work, set stop rules and present the plan
when-to-use: The user asks for a strategy, a campaign or "where should I advertise?"
---

# Campaign Plan

Verified: 2026-12-12 | Refresh: 90d | Sources: method of this plugin; limits per platform in [platform-coverage.md](../../marketing-connect/references/platform-coverage.md). The idea of a plan that states its own assumptions and trade-offs follows `campaign-plan` in https://github.com/anthropics/knowledge-work-plugins

A plan is a series of choices. If nothing was given up, it is a list of ideas.

## Choose the channel

First, how do buyers meet this product? People already search for it: candidates start with search. They do not know it exists, or do not think of it: start with social and video.

Then give each candidate yes or no on four questions. Keep the one with the most yes answers as the main channel, and at most one other as support. In a tie, take the one whose result can be counted.

| Question | How to know |
|---|---|
| Are the buyers there? | Customer answers, order sources, competitors that advertise there for a long time |
| Can we make what it needs, at its rhythm? | One person without a camera will not keep up a TikTok account |
| Can we count the result? | Tracking in place, or a question asked at the till |
| Can the budget buy enough results to learn? | Calculation in [funnel-kpis.md](funnel-kpis.md) |

Organic and AI search belong to `seo-expert`. LinkedIn ads cannot be read or changed by the agent: plan for exports.

## Message and offer

- **Message**: one sentence. For [customer] who [situation], [product] brings [result], because [proof]. If the proof is missing, it is an assumption to test, not a message.
- **Offer**: what makes someone act now. A discount is one option; a guarantee, a trial, a bundle, a deadline that really exists or a smaller first step often cost less margin. Compute its cost per sale before proposing it.
- A false deadline or a crossed-out price that was never charged is refused: see `marketing-compliance`.

## Phases

| Phase | Purpose | Goes to the next phase when |
|---|---|---|
| Prepare | Tracking tested, page ready, creative made, checks passed | A test result appears where it should |
| Learn | Few, very different messages, limited spend | One message clearly does better, or the maximum is spent |
| Scale | More budget on what works, new versions of the same idea | Cost per result stays under the allowed cost |
| Keep | Renew creative, work on existing customers | - |

Skip "Prepare" only if it was already done and checked.

## Stop rules

Write them before starting; afterwards, hope decides.

- **Stop**: maximum spend reached, or cost per result above [x] after [n] results.
- **Continue**: cost per result under the allowed cost, guardrail unchanged.
- **Look again on**: a date, not "soon".

Platforms need time after each change. Durations and learning phases are in each platform's ads skill.

## Size the work

List every piece to make (videos, images, texts, page, e-mails), who makes it, and by when. Count backwards from the start date and add the platform's ad review. If it does not fit, cut formats, not checks.

## Name the campaign

`YYYY-MM-<short-name>`, lower case, no accent, such as `2026-12-gift-vouchers`. It is the folder name in `marketing/campaigns/`; how it appears in links is decided in `marketing-tracking`.

## Show the plan

1. The goal, the allowed cost and the budget, with the calculation.
2. What we do, in what order, and the first action this week.
3. What we leave aside, and why.
4. What is assumed, and how the first weeks will check it.
5. What is needed from the owner: photos, an answer, an access.
