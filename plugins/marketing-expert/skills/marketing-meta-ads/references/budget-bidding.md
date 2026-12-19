---
name: budget-bidding
description: What a daily or lifetime budget can really spend, how to hold a firm total, bid strategies, raising and lowering, moving money between campaigns
when-to-use: Before setting or changing any amount, and to check that a request's amount will hold
---

# Budget and Bidding

Verified: 2026-12-12 | Refresh: 30d | Sources: https://www.facebook.com/business/help/190490051321426, https://www.facebook.com/business/help/1364841787225722, https://developers.facebook.com/documentation/ads-commerce/marketing-api/bidding/overview/budgets, https://developers.facebook.com/documentation/ads-commerce/marketing-api/bidding/guides/adset-budget-sharing, https://developers.facebook.com/documentation/ads-commerce/marketing-api/bidding/overview/bid-strategy, https://developers.facebook.com/documentation/ads-commerce/marketing-api/reference/ad-campaign-group, https://developers.facebook.com/documentation/ads-commerce/marketing-api/reference/ad-account

## What a budget can spend

| Type | One day | In total |
|---|---|---|
| Daily | Up to 175% of the amount on a good day | At most 7 times the amount per week, Sunday to Saturday |
| Daily, running less than 7 days | Same | At most the amount times the number of days |
| Daily, with ad set budget sharing | Up to 210% for one ad set | 8.4 times a week for one ad set, taken from the others |
| Lifetime | Not limited by day | Never more than the amount, unless the settings are changed |

The Marketing API's budget page still says 25% over a day; the Help Center gives 75%. Plan with the higher figure.

So 50 EUR spent on a 30 EUR daily budget is normal, not an error. Judge the week.

Changing a daily budget in the middle of a week: Meta counts the rest of the week pro rata and may add up to 25% of a daily budget.

## Holding the amount the user gave

| The user says | Set |
|---|---|
| "500 EUR until the 31st" | Lifetime budget 500, end date on each ad set. The firmest choice |
| "20 EUR a day for two weeks" | Daily budget 20, end date on each ad set, maximum 280 EUR |
| "20 EUR a day", no end | Period missing: ask that one question |
| "100 EUR a month" | Check the account's minimum first (`min_daily_budget`); one lifetime budget per month is simplest |

- The end date lives on the **ad set** (`end_time`). The campaign's own `stop_time` only reflects it and cannot be set.
- A lifetime budget requires an end date. A daily one without an end date spends until someone stops it.
- Amounts are sent in the currency's smallest unit: 500 EUR is `50000`. Some currencies have no cents: read an existing budget and compare it with Ads Manager before the first write.
- A campaign spend cap is a second barrier, with a minimum of about 100 USD. An account spending limit stops all delivery when reached. Set either only if the user asks.

Compute and report the maximum total before activating.

## Budget on the campaign or on the ad sets

| Choose | When |
|---|---|
| Campaign (Advantage+ campaign budget) | Same goal and comparable audiences: Meta moves the money to the best opportunity |
| Ad set | An amount must be guaranteed to a country, a product or a test |

With a campaign budget, an ad set that receives little was not proved bad. Judge the campaign total.

## Bid strategy

| In Ads Manager | In the API | Use when | Risk |
|---|---|---|---|
| Highest volume | `LOWEST_COST_WITHOUT_CAP` | Default. Spend the whole budget, learn what a result costs | No control of the cost |
| Cost per result goal | `COST_CAP` | The allowed cost is known from real history | Spends less, or nothing, if set too low. Meta does not guarantee it |
| ROAS goal | `LOWEST_COST_WITH_MIN_ROAS` | Order values are sent correctly and vary a lot | Same |
| Bid cap | `LOWEST_COST_WITH_BID_CAP` | Someone follows the auction closely | It caps the bid, not the cost you read |

Start with the default. Move to a cost goal when you have a stable month, and set it near the cost really observed, not near the wish. An ad set with a cost goal that does not spend is doing what it was told.

## Raising and lowering

- Meta gives no safe percentage: 100 to 101 does not restart learning, 100 to 1,000 can. The popular "never more than 20%" is not on its pages.
- If the user names an amount, set it in one change. Mention that results may be unstable for about a week.
- Expect the cost per result to rise with the budget: the cheapest opportunities are used first. Raise only where the present cost is clearly under the allowed cost, over enough results ([audit.md](audit.md)).
- Lowering: check that what remains still buys several results a week. Otherwise merge or pause instead of spreading thin.

## Moving money between campaigns

Move when all are true: both count the same result the same way, each has enough results for the difference to be real, the receiving one has room (it spends its whole budget, frequency is not climbing). Moving is two writes: lower one, raise the other, total unchanged. Within a request such as "shift 10 EUR a day from A to B", do both, then read both back.
