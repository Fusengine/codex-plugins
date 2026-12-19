---
name: test-backlog
description: Ordering the changes to a page, knowing whether a test is possible, comparing before and after when it is not, and writing down what was learned
when-to-use: Several ideas compete, someone asks for an A/B test, or a change must be judged
---

# What to Change First

Verified: 2026-12-12 | Refresh: 90d | Sources: method of this plugin, no external source; sample sizes and statistics: `marketing-measurement`

## Repair, improve, test

| Kind | Example | Do |
|---|---|---|
| Repair | Broken link, wrong price, error without a message | At once, all together |
| Improve | Missing total price, objection without an answer | Make it, note the date, compare |
| Test | Two good ideas, real doubt | Comparison test if the traffic allows it |

## Order the ideas

Three marks from 1 to 3, and their reasons:

- **Reach**: how many visitors see this place? (first screen 3, bottom of page 1)
- **Evidence**: what says it is a problem? (figures and customers 3, one of them 2, opinion 1)
- **Ease**: text 3, layout 2, development 1

Multiply, take the highest. The mark serves to discuss; it predicts nothing. An idea whose only evidence is "I read that" has 1.

## Is a test possible?

Count the actions per month on this page, not the visits. With a few dozen, no honest test distinguishes two versions in a reasonable time, unless the difference is enormous. `marketing-measurement` gives the number needed; if it would take more than about two months, do not test: improve and compare.

## Before and after, honestly

1. Write what is expected, on which figure, over how long, **before** changing.
2. Change on one day, noted in the log.
3. Compare whole weeks, same days, same sources. Remove campaigns that exist on only one side.
4. Look for what else changed: season, price, ad, stock, outage.
5. Conclude in proportion: "better, probably thanks to it", "nothing visible", "worse, we go back".

A comparison before and after gives an indication. It is worth a lot more than a test stopped after four days because it was winning.

## Running a test

One hypothesis ([hypothesis.md](templates/hypothesis.md)), one difference, visitors divided at random by a tool, duration fixed beforehand and in whole weeks, one figure to decide and one guardrail (margin, refunds). Do not look at the result every day to stop on a good one. Keep the loser in the file with its reason: that is how the next idea gets better.

## Cannot decide between ideas?

Ask five customers: "What nearly stopped you?" and "What did you look for and not find on the page?" It costs an hour and often replaces the list.
