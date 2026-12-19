---
name: marketing-measurement
description: Use when someone wants to know what marketing really brought - weekly or monthly report, "did it work?", "which channel should I keep?", platforms that claim more sales than the shop made, attribution models and windows, return on ad spend, cost per new customer, A/B test result, "is this ad really better?", how many results a test needs, lift or holdout test, a pause to see what changes. Says what a figure proves and what it does not. Not for tags, consent or broken counting (marketing-tracking), what to test in an ad (marketing-creative), changing a campaign (the marketing-*-ads skills) or SEO reports ($seo:seo-audit).
---

<objective>
Turns figures into a decision the owner can trust: what the business earned, what
advertising can reasonably claim, what is only chance, and what to do next. A figure
that cannot support a decision is said to be so.
</objective>

# Marketing Measurement

## Agent Workflow

1. Read `marketing/context.md`: goal, starting value, allowed cost per result, contribution per sale, "Counted in". Read `marketing/tracking/plan.md` for the ledger (the tool where sales are true whatever the tags say) and the known gaps, and the previous report in `marketing/reports/`.
2. Check that counting works ([verification.md](../marketing-tracking/references/verification.md), "Compare with the ledger"). Results counted twice or not at all: repair first, and report only what the ledger shows.
3. Get the figures from connected accounts or exports, same days, same currency, same time zone. Reads follow [acting-on-request.md](../marketing-connect/references/acting-on-request.md).
4. Find the question below.

## Which question, which evidence

| Question | Evidence | Where |
|---|---|---|
| "How did we do this month?" | Ledger, total spend, contribution | "Make a report" below |
| "Which of my campaigns does better?" | One platform's own count, campaigns compared with each other | [attribution.md](references/attribution.md) |
| "Which channel should I keep?" | Ledger, Analytics, the question asked to customers; a pause if money is at stake | [attribution.md](references/attribution.md), [incrementality.md](references/incrementality.md) |
| "What would I lose if I stopped?" | Lift test, holdout, region or pause | [incrementality.md](references/incrementality.md) |
| "Is A better than B?" | A comparison test, with enough results | [test-statistics.md](references/test-statistics.md) |
| "Is it getting worse?" | The gap between two periods against chance | [test-statistics.md](references/test-statistics.md), "Two periods" |

## What a figure proves

| Figure | Proves | Does not prove |
|---|---|---|
| Sales in the ledger | The business sold that | That marketing caused it |
| Conversions in an ad platform | A person saw or clicked the ad, then bought within the window | That they would not have bought otherwise |
| Return on ad spend in a platform | Value claimed for each euro spent, under that platform's rules | Profit; a comparison between platforms |
| Sales per channel in Analytics | The last known paths, for visitors who accepted | The effect of an ad that was seen and not clicked |
| "How did you hear about us?" | What customers remember | Exact shares |
| Total spend / new customers | What a customer costs, all channels together | Which channel does it |
| Difference with a group that saw no ad | What the ads added, with a margin of error | That the same will hold at another budget or season |

Say "Meta claims 30 sales" and "the shop made 40", never "Meta brought 30 sales".

## Decisions that change the result

| Situation | Decision |
|---|---|
| The platforms together claim more sales than the ledger | Normal overlap. Decide on the ledger; use each platform only to sort its own campaigns |
| Total cost per new customer is under the allowed cost, and sales grow with spend | Continue, even if no platform explains it neatly |
| A platform shows an excellent return, the ledger does not move when its budget does | Its ads probably reach people who would have bought. Propose a pause ([incrementality.md](references/incrementality.md)) |
| A gap that chance can produce | Change nothing for that reason, and say how many more results would settle it |
| Fewer than about 30 results in the period | Lengthen the period, or judge an earlier step as an indication |
| The period includes a sale, a holiday, a stock shortage or a tracking change | Say it beside the figure, and compare with the same weeks of last year if they exist |
| Figures move after the period closes | Conversions arrive late. Read again after the usual delay between click and sale |

## Make a report

| | Weekly | Monthly |
|---|---|---|
| Question | Is something broken or running away? | Does it pay, and what do we change? |
| Length | Ten lines | One to two pages |
| Decides | Repair, pause, or leave alone | Budget, channels, tests, offer |
| Never | A winner, a trend | - |

**Collect**, for the same days everywhere:

1. Ledger: results, new customers, revenue without tax, refunds.
2. Spend: every platform, plus creators, tools and fees if the business counts them. Say what is included.
3. Platforms: spend, results claimed and their window, per campaign.
4. Analytics: results per source.
5. What happened: sales, holidays, stock, price, site or tracking changes, and `marketing/actions.md`.

**Calculate.** Invented month: 1,500 EUR of advertising, 180 orders, 9,000 EUR of revenue without tax, 60 new customers, 36 EUR left on a first order after product, delivery and payment fees.

| Figure | Formula | Example |
|---|---|---|
| Cost per new customer, to compare with the allowed cost | Total spend / new customers | 1,500 / 60 = 25 EUR |
| Left after advertising, on new customers | New customers x contribution - spend | 60 x 36 - 1,500 = 660 EUR |
| Revenue per euro of marketing: mixes loyal and new customers, useful against its own past only | Total revenue / total spend | 9,000 / 1,500 = 6 |
| Cost of the last customers gained | Extra spend / extra new customers, against the month before | 1,000 EUR had brought 45: 500 / 15 = 33.33 EUR |

The last line shows when growth becomes expensive: 25 EUR on average, but 33 for the latest ones. With few customers it moves a lot: read it over several months.

If new customers are not known, use results, and write that loyal customers are inside.

**First month of advertising:** show two figures side by side. Invented: 450 EUR, 28 bookings against 22 before. The average, 450 / 28 = 16 EUR, counts people who would have come anyway. The extra, 450 / 6 = 75 EUR, depends on a gap that chance can produce. Neither settles it: say so, and read again with three months.

**Write**, in this order: the answer and what you would do; the business; what advertising cost; each channel, with "claimed by"; what was learned, and how sure; what is uncertain; three actions at most. Check each "up" or "down" against chance first. Leave out impressions, likes and click rates unless they explain a decision. Bad news goes in the first two sentences, with its size in money.

**After**: move what was learned into `marketing/context.md`. Recommendations are proposals; applying them needs a request.

## Rules

1. **The ledger leads.** Every report starts with it.
2. **Each figure carries its source, its period and its currency.** Tax included or not is written once, for the whole report.
3. **Platforms are not added together** to make a total: several claim the same sale.
4. **A range rather than a point** when results are few.
5. **Rule written before the test**: what is compared, on which result, until when, what will be decided.
6. **No outside benchmark** without its source and date; the business's own past first.
7. **Fact, interpretation and missing data stay apart.** "Sales fell by 12" is a fact; "because of the price" is an interpretation.

## What to tell the owner

First the answer: "Advertising cost 25 EUR per new customer, under your limit of 26. I would continue, and stop campaign B." Then the three figures behind it. Then what is uncertain, in one sentence, without the words significance, p-value or confidence interval: "With 18 sales against 12, chance alone can explain the gap."

## Reference Guide

| Topic | Reference | When to consult |
|---|---|---|
| **Attribution** | [attribution.md](references/attribution.md) | Platforms, Analytics and the ledger disagree; windows and models |
| **Real effect** | [incrementality.md](references/incrementality.md) | Before cutting or doubling a channel |
| **Tests and chance** | [test-statistics.md](references/test-statistics.md) | Sample size, winner, two periods |

| Template | Goes to |
|---|---|
| [weekly-report.md](references/templates/weekly-report.md) | `marketing/reports/YYYY-Www.md` |
| [monthly-report.md](references/templates/monthly-report.md) | `marketing/reports/YYYY-MM.md` |
