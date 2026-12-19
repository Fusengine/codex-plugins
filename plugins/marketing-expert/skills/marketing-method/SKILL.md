---
name: marketing-method
description: Use when starting any marketing work for a business, when marketing/context.md is missing or stale, or when the user asks for a strategy, a campaign plan, a budget, goals and KPIs, a content calendar or a launch - "I want more customers", "where should I advertise?", "plan my Christmas campaign". Entry point of the marketing skills - it writes the context file the others read and says which one comes next. Not for customer or competitor research (marketing-research), ads and scripts (marketing-creative), changes on an account (marketing-connect) or an SEO roadmap (seo-plan in seo-expert).
---

<objective>
Turns "I want more customers" into a written context, one measurable goal, a budget
that the business can afford and a plan someone can carry out. Every other marketing
skill reads the context file made here.
</objective>

# Marketing Method

## Agent Workflow

1. Read `marketing/context.md` and `marketing/accounts.md` if they exist. If the context is older than 90 days, or the offer, price or goal has changed, refresh only the lines concerned.
2. No context: build one before anything else, from what can be read, then one message for what is missing ([context-file.md](references/context-file.md)).
3. Find the request in "Where to go" and load that skill. For a strategy, a plan, a budget, a calendar or a launch, stay here and follow "Steps".

For a small, clear task ("shorten this caption"), do not stop to build a full context: read what exists, do the task, and say what you assumed.

## What every skill needs from the context

| Block | Question it answers | Without it |
|---|---|---|
| Offer | What is sold, at what price, what is left after variable costs? | No budget, no allowed cost |
| Customer | Who buys, what triggers it, what holds them back? | Generic copy |
| Voice | How does the business talk, what does it never say? | Text that sounds like anyone |
| Goal | Which number, from what to what, by when? | Nothing to judge |
| Proofs | What can be shown: reviews, figures, photos, guarantees? | Claims that must be dropped |
| Limits | Budget, capacity, stock, countries, rules, forbidden subjects | A plan that cannot be delivered |

## Where to go

| The user wants | Skill | Give it |
|---|---|---|
| To connect accounts, publish, reply, spend | `marketing-connect` | Account, content, amount, period |
| To know customers or competitors better | `marketing-research` | The customer block, competitor names |
| Ads, hooks, scripts, sizes, tests | `marketing-creative` | Customer, proofs, voice, the campaign brief |
| Meta, TikTok, LinkedIn, Google or YouTube campaigns | `marketing-meta-ads`, `marketing-tiktok-ads`, `marketing-linkedin-ads`, `marketing-google-youtube-ads` | Goal, allowed cost, budget, limits |
| Posts, comments, messages, a crisis | `marketing-organic-social` | Voice, calendar, reply policy |
| Creators | `marketing-influencer` | Customer, proofs, budget |
| Tags, consent, campaign links | `marketing-tracking` | The action that counts as a result |
| To know what worked, a report | `marketing-measurement` | Goal, starting value, period |
| E-mail flows | `marketing-email-lifecycle` | Customer, offer, consent status |
| A page that converts better | `marketing-landing-cro` | Offer, objections, the ad that leads to it |
| To check something before it goes out | `marketing-compliance` | Claims, countries, the final text |

Usual order for a new business: context, research if the customer block is mostly assumptions, tracking, creative, one campaign, measurement. Skip what already exists and works.

## Steps for a plan

1. **Goal.** One business result with a number and a date ("40 bookings a month by 31 March, from 22"). "More visibility" is a means: ask yourself what it should bring, and propose it.
2. **Money.** Compute what one result may cost and what budget follows ([funnel-kpis.md](references/funnel-kpis.md)). If the goal costs more than it brings, say it now.
3. **Weakest link.** With history, find the step of the funnel that breaks first; the plan repairs that one before buying more traffic.
4. **Choice.** One main channel, one support, one message, one offer ([campaign-plan.md](references/campaign-plan.md)). Write down what is not done and why.
5. **Brief.** Fill [campaign-brief.md](references/templates/campaign-brief.md) in `marketing/campaigns/<campaign>/brief.md`.
6. **Dates.** Calendar for publications ([calendar.md](references/calendar.md)), checklist for a launch ([launch-checklist.md](references/templates/launch-checklist.md)).
7. **Check.** Every figure has a source or is marked as an assumption; the budget fits the limits; someone can make each piece on time.

## Decisions that change the result

| Situation | Decision |
|---|---|
| Results are not counted, or counted twice | Tracking first. Optimising on wrong numbers makes things worse |
| The page or the offer does not convert the visitors already there | Fix it before buying more |
| Customers exist but do not come back | E-mail and existing customers first: they are already paid for |
| Nobody knows who buys | Talk to customers for a week before a paid campaign |
| The business cannot absorb more orders | No acquisition: work on price, margin or waiting list |
| No history at all | A test with a fixed maximum and one question to answer, no forecast |

## Rules

1. **Fact, observation or assumption**: each line of the context says which. An assumption is allowed, a disguised one is not.
2. **No benchmark from memory.** Compare the business with its own past. An outside figure needs a source and a date.
3. **No promise of results.** Give the calculation and what it depends on.
4. **Few things.** A small business carries out a plan of three actions, not fifteen.
5. **A plan is not a go.** It allows neither publication nor spending; see [acting-on-request.md](../marketing-connect/references/acting-on-request.md).

## What to tell the owner

Plain words, ten lines at most: the goal and its number, what one customer may cost and the budget that follows, what you would do first and why, what you would leave aside, what is assumed, and the one thing you need from them.

## Reference Guide

| Topic | Reference | When to consult |
|---|---|---|
| **Context** | [context-file.md](references/context-file.md) | No context, or a stale one |
| **Goal, money, funnel** | [funnel-kpis.md](references/funnel-kpis.md) | Any target, budget or diagnosis |
| **Plan** | [campaign-plan.md](references/campaign-plan.md) | Choosing channels, message, offer, phases |
| **Calendar** | [calendar.md](references/calendar.md) | Regular publications, seasonal dates |

| Template | Goes to |
|---|---|
| [marketing-context.md](references/templates/marketing-context.md) | `marketing/context.md` |
| [campaign-brief.md](references/templates/campaign-brief.md) | `marketing/campaigns/<campaign>/brief.md` |
| [launch-checklist.md](references/templates/launch-checklist.md) | `marketing/campaigns/<campaign>/launch.md` |
