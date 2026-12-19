---
name: marketing-linkedin-ads
description: Use when planning, auditing or improving paid campaigns on LinkedIn - B2B audiences by job, seniority, company or uploaded list, account-based campaigns, lead forms, thought leader, document, message and conversation ads, bids and budgets, "our LinkedIn leads are bad", "is LinkedIn worth it for us?", a Campaign Manager export to read. The agent has no connection to LinkedIn ads - it works from exports and gives the user exact steps to carry out. Not for posts by a member or a page (marketing-organic-social), format specs (marketing-creative), tag and offline conversions (marketing-tracking) or finding competitors' ads (marketing-research).
---

<objective>
Helps a business that sells to other businesses decide whether LinkedIn ads are worth
it, build a campaign a person can enter in Campaign Manager without guessing, and judge
it on qualified conversations rather than on cheap forms.
</objective>

# Marketing LinkedIn Ads

## What works, and what does not

| | Through the agent | Instead |
|---|---|---|
| Read an ad account | No connection exists in this plugin | CSV exports dropped in `marketing/imports/` ([audit.md](references/audit.md)) |
| Create, change, pause, spend | No | Written steps for the user, in the order of Campaign Manager's screens |
| Read leads | No | Export made by the user, kept out of the conversation: it holds personal data |
| Publish a post as a member | Yes, through Treg | `marketing-organic-social` |

LinkedIn does have an Advertising API, whose access is granted to a developer application by LinkedIn. It is a project of its own, not a setting. Bulk CSV import exists in Campaign Manager, but LinkedIn reserves it for managed accounts.

Say it in the first answer: "I cannot see or change your LinkedIn account; send me this export and I will tell you what to change." Never write that a change was made: the user makes it, then sends a capture or a new export, and you compare.

**Names changed in October 2025.** "Campaign group" became **campaign**, "campaign" became **ad set**. This skill uses the new names; old exports and some accounts still show the former ones. Ask which the user sees before giving steps.

## Agent Workflow

1. Read `marketing/context.md`: who buys, contribution per client, sales cycle, who calls the leads back. Read `marketing/accounts.md`, `marketing/tracking/plan.md` and earlier audits.
2. An account exists: ask for the exports before advising. None exists: go to "Is LinkedIn the right place?".
3. Past the refresh date of a reference, reopen its source: limits and screens move.

## Is LinkedIn the right place?

| Question | Good sign | Bad sign |
|---|---|---|
| Is the buyer defined by a job, a sector or an employer? | "Maintenance managers in food factories" | "People who like good coffee" |
| What is one client worth, and what share of leads sign? | The allowed cost per lead ([funnel-kpis.md](../marketing-method/references/funnel-kpis.md)) leaves room for expensive clicks | A small basket, bought once |
| Who calls a lead back, and when? | A named person, within a day | "We will look at them on Friday" |
| Is there something worth giving? | A useful guide, a diagnosis, a price simulation | "Discover our solutions" |
| How many such people are there? | 50,000 or more, or several thousand clearly defined, or a list of named companies | 800 people: write to them one by one |

Two bad signs: propose search ads, direct contact or posts by the founder first. If LinkedIn still seems right, start with a maximum the user accepts to lose, and say how many leads it could buy at the allowed cost.

## Decisions, in this order

1. **The step sold.** A first campaign sells a conversation or a document, rarely the product.
2. **Audience**: one clear group per ad set ([audiences.md](references/audiences.md)).
3. **Objective and format** ([formats-bidding.md](references/formats-bidding.md)).
4. **Form or page** ([lead-gen.md](references/lead-gen.md)): a form gives more contacts, a page gives more motivated ones.
5. **Budget, bid, end date.** Firm total: lifetime budget with an end date.
6. **What counts**: the lead that sales accepted, not the form sent. Decide now who writes it, and where.

## Steps for a campaign

1. Fill the campaign brief (`marketing-method`) and the texts and files (`marketing-creative`; sizes are there).
2. Check claims and targeting with `marketing-compliance`. LinkedIn forbids targeting on sensitive data and reviews each ad, usually within 24 hours.
3. Check tracking: `marketing-tracking`. The tag is active, or the form's leads reach the person who calls.
4. Write the set-up sheet, one line per field, in the order of the screens:

```text
Campaign     name, status draft, lifetime budget or none
Ad set       name, objective, location, profile language
Audience     include / narrow further / exclude, size shown by LinkedIn: ...
Switches     audience expansion: off. LinkedIn Audience Network: off
Format       ...
Budget       amount, start, end date. Maximum total: ...
Bid          optimisation goal, strategy, amount if any
Conversions  attached to this ad set: ...
Ads          text, headline, file, link with its parameters
```

5. The user enters it, leaves it as a draft, and sends a capture. Compare field by field, then say "you can launch".
6. After launch: spend and refusals the next day, leads and their quality every week, first reading on the date in the brief.

Two switches are on by default and change who sees the ad: audience expansion and the LinkedIn Audience Network. Turn them off for a precise first campaign; test them later, one at a time.

## What to tell the owner

What one lead may cost and why; how many leads the budget can buy at that price; who must call them back, and how fast; what they have to click, as a short numbered list; when you read the results together. No promise on the cost per lead: there is no reliable figure before the first weeks.

## Reference Guide

| Topic | Reference | When to consult |
|---|---|---|
| **Audiences** | [audiences.md](references/audiences.md) | Job, company, list, retargeting, account-based |
| **Formats, objective, bid** | [formats-bidding.md](references/formats-bidding.md) | Choosing a format, setting a budget |
| **Leads** | [lead-gen.md](references/lead-gen.md) | Forms, quality, follow-up |
| **Audit** | [audit.md](references/audit.md) | Exports to request, reading, what to change first |

| Template | Goes to |
|---|---|
| [audit-report.md](references/templates/audit-report.md) | `marketing/audits/YYYY-MM-DD-linkedin.md` |
