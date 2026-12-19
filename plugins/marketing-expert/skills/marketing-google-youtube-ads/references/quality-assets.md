---
name: quality-assets
description: What Quality Score, Ad Strength and the optimisation score really measure, which of them to work on, the assets that help a search ad, and how to sort Google's recommendations
when-to-use: A score is low, Google recommends changes, or ads need assets
---

# Scores and Assets

Verified: 2026-12-12 | Refresh: 90d | Sources: https://support.google.com/google-ads/answer/6167118, https://support.google.com/google-ads/answer/6167130, https://support.google.com/google-ads/answer/9921843, https://support.google.com/google-ads/answer/9061546, https://support.google.com/google-ads/answer/10279006

None of these scores is a business result.

| Score | Says | Does not say |
|---|---|---|
| **Quality Score**, 1 to 10, per keyword | How expected clicks, relevance of the ad and the page compare with advertisers on the same searches, over 90 days | Not used in the auction; "-" means too few searches |
| **Ad Strength**, poor to excellent | Whether enough varied texts were given | Not used for ranking or for Quality Score |
| **Optimisation score**, 0 to 100% | How far the account follows Google's recommendations. Dismissing one raises it as much as applying it | Whether the account earns money |

Google publishes average gains for advertisers who improve Ad Strength. They describe its own customers as a whole: not a forecast for this account.

## Work on Quality Score only where it matters

Take the keywords that cost the most and have a part marked "below average":

| Part | Change |
|---|---|
| Ad relevance | Split the group: fewer intentions, the searched words in the ad |
| Expected click rate | A more precise promise, a price, a proof, a reason to act: `marketing-creative` |
| Landing page | The page answers the search, loads fast, works on a phone: `marketing-landing-cro` |

A keyword with a low score that sells under the allowed cost is left alone. An average score for the whole account means nothing.

## Assets of a search ad

| Asset | Use |
|---|---|
| Headlines, descriptions | All different in meaning. Limits in [platform-specs.md](../../marketing-creative/references/platform-specs.md) |
| Sitelinks | 6 or more for a good Ad Strength; each to a page that deserves a click |
| Callouts, structured snippets | Facts: "Free parking", list of courses |
| Call | Only during opening hours, and if calls are counted |
| Location | With a Business Profile |
| Image, price, promotion | When true and up to date; take off on the last day |

Pin a text only for a legal mention or a message that must be there. With Final URL expansion on, pinning is ignored.

`assets_create_asset` creates them in the account library. The user then attaches each to the campaign: give the list "asset, campaign".

## Google's recommendations

Sort them by asking: whose money, whose goal?

| Recommendation | Attitude |
|---|---|
| Repair: conversion tag, refused ad, broken page, conflicting negatives | Do it |
| Add assets, remove redundant keywords | Usually fine, after reading |
| Raise the budget | Only if the campaign is limited **and** its cost per new customer is under the allowed cost |
| Broad match, AI Max, Performance Max, target changes | A test with a rule, never a click on "Apply" |
| Auto-apply | Off. Check that it is, in an audit: it lets Google change the account alone, budgets excepted |

Tell the owner when you dismiss one, and why. A score of 70% with good reasons is a healthy account.
