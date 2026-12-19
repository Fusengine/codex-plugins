---
name: funnel-kpis
description: From a business goal to one number, an allowed cost per result, a budget and a diagnosis - calculations with an invented example, KPI per funnel step, which step to repair first
when-to-use: Setting a target or a budget, choosing KPIs, or finding why results are weak
---

# Goal, Money, Funnel

Verified: 2026-12-12 | Refresh: 90d | Sources: https://www.facebook.com/business/help/1438417719786914, https://www.linkedin.com/help/lms/answer/a424570, https://support.google.com/google-ads/answer/7450050, https://support.google.com/google-ads/answer/2375464

## One goal

Write it as: **result, starting value, target, date, where it is counted**. "Workshop bookings, 22 a month, 40 a month, by 31 March, counted in the booking tool."

Add one guardrail that must not get worse: margin, refund rate, quality of leads. Everything else is for diagnosis, not a goal.

## What a result may cost

| Step | Calculation | Invented example |
|---|---|---|
| Contribution of a sale | Price without tax, minus product, delivery and payment fees | 60 - 24 = 36 EUR |
| Highest cost before losing money | The contribution itself | 36 EUR |
| Allowed cost | Contribution, minus the profit to keep per sale | 36 - 10 = 26 EUR |
| Break-even return on ad spend | Price without tax / contribution | 60 / 36 = 1.67 |
| Allowed cost per lead | Allowed cost x share of leads that buy | 26 x 20% = 5.20 EUR |
| Budget for the target | Extra results wanted x allowed cost | 18 x 26 = 468 EUR a month |

- Use the second and third purchases of a customer only if the business has measured them. Otherwise count the first sale alone.
- Check whether the platform's sales figure includes tax and delivery. If it does, its return on ad spend looks better than it is.
- The budget line says what the target may cost, not what will happen. The real cost per result is known only after running.

**The owner's budget is smaller than the line above:** plan with the budget, and say what target it supports (300 EUR at 26 EUR is 11 extra sales, not 18). Show what the first target would need, and let the owner choose; the budget is never raised for them. Narrow the plan too: one channel, one audience, one offer. The monthly budget is the one for the month of the target; the months before can start lower.

**No history:** fix a maximum you accept to lose, and divide it by the allowed cost. That gives the number of results it could buy at best. If it is a handful, no test will settle anything: say so, and use the money to learn one thing. Sample sizes are in `marketing-measurement`.

## The chain

| Step | Look at | Weak: look first at | Skill |
|---|---|---|---|
| Seen | Reach, impressions, frequency | Budget, audience too narrow, ad limited or refused | the platform's ads skill |
| Attention | Share of people still watching after a few seconds | First image, first sentence | `marketing-creative` |
| Click | Click rate on the link, cost per click | Message, offer, call to action | `marketing-creative` |
| Arrival | Page loads compared with clicks | Slow page, broken link, consent banner | `marketing-landing-cro`, `marketing-tracking` |
| Action | Conversion rate, cost per result | Page, price, trust, form | `marketing-landing-cro` |
| Value | Margin per order, quality of leads | Offer, audience | this skill |
| Return | Second purchase, unsubscribes | Follow-up after the sale | `marketing-email-lifecycle` |

How to read it:

1. Check that results are counted correctly before judging anything.
2. Compare each step with the business's own earlier period, same season and same source when possible.
3. Repair the earliest step that got clearly worse and has enough volume to mean something. Later steps suffer from it.
4. Change one step, wait, read again. Two changes at once teach nothing.

Platforms count differently. A "view" is not the same event from one to another; Google Ads even counts "TrueView views" (the name since October 2025) apart from the public view count. Compare a platform with itself, and compare platforms only on results counted in one place outside them.

## Goal to platform objective

The objective tells the platform what to look for, so choose the one closest to the money that can be counted.

| Business goal | Meta | LinkedIn | Google Ads |
|---|---|---|---|
| Be known | Awareness | Brand awareness | YouTube reach, views, and engagements |
| Bring visitors | Traffic | Website visits | Website traffic |
| Start conversations by message | Engagement | - | - |
| Get contacts | Leads | Lead generation | Leads |
| Sell | Sales | Website conversions | Sales |
| Get app installs | App promotion | - | App promotion |

TikTok's objectives are in `marketing-tiktok-ads`. Traffic campaigns find people who click, not people who buy: choose them only when the visit itself is the goal, or when sales cannot be counted yet.
