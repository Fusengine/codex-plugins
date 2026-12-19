---
name: account-structure
description: The three levels of a Meta account, today's six objectives, what turns Advantage+ on, the learning phase and how many ad sets a budget can feed
when-to-use: Building a campaign, or finding why ad sets never stabilise
---

# Account Structure

Verified: 2026-12-12 | Refresh: 90d | Sources: https://www.facebook.com/business/help/1438417719786914, https://developers.facebook.com/documentation/ads-commerce/marketing-api/advantage-campaigns, https://www.facebook.com/business/help/112167992830700, https://www.facebook.com/business/help/316478108955072, https://www.facebook.com/business/help/269269737396981, https://www.facebook.com/business/help/2720085414702598

## Three levels

| Level | Holds |
|---|---|
| Campaign | Objective, special category, budget when it is shared between ad sets |
| Ad set | Audience, placements, optimisation event, attribution setting, start and end dates, budget when it is not shared |
| Ad | Image or video, text, link, the Page and Instagram account shown |

## Six objectives

| The business wants | Objective | Value in the API |
|---|---|---|
| To be known | Awareness | `OUTCOME_AWARENESS` |
| Visits | Traffic | `OUTCOME_TRAFFIC` |
| Messages, interactions | Engagement | `OUTCOME_ENGAGEMENT` |
| Contacts | Leads | `OUTCOME_LEADS` |
| App installs or actions | App promotion | `OUTCOME_APP_PROMOTION` |
| Orders, bookings paid online | Sales | `OUTCOME_SALES` |

Old names (Conversions, Reach, Messages, Catalog sales) still appear in reports. Traffic finds people who click; do not use it to get orders that can be counted.

## Advantage+

It is no longer a separate campaign type, it is a state. A Sales, Leads or App promotion campaign shows Advantage+ "on" when all three are true:

1. The budget is set at campaign level.
2. At least one ad set uses Advantage+ audience, or has no targeting other than place.
3. No ad set restricts placements. Exclusions at account level are allowed.

Read it in `advantage_state_info` on the campaign: `ADVANTAGE_PLUS_SALES`, `ADVANTAGE_PLUS_LEADS`, `ADVANTAGE_PLUS_APP` or `DISABLED`, with the state of each lever.

- "Off" is not a fault. A shop that delivers in one town, or a retargeting campaign, has good reasons to restrict.
- The former Advantage+ shopping and app campaign types can no longer be created through the API since v25.0. Old shopping campaigns that use the existing-customer budget cap are paused with v26.0 and can only be moved by duplicating them in Ads Manager. Look for one in any audit: a campaign that "stopped by itself" may be that.
- To keep a cap on existing customers today: two ad sets, one including the customer list as a firm limit with a daily spend cap, one excluding it.

## Learning phase

An ad set is in learning after its creation and after each significant edit. It usually stabilises after about 50 results in the week that follows. For Shops ads Meta gives 17 purchases on the website and 5 on Meta. Results cost more and vary more until then.

"Learning limited" means the ad set is unlikely to get there with its present setup. Meta says it is not a penalty.

Significant edits, which start learning again:

| Always | Depending on size |
|---|---|
| Targeting, creative, optimisation event, a new ad in the ad set, bid strategy, a pause of 7 days or more | Budget, spend limit, bid or cost goal |

Changing the budget or the bid strategy of a campaign that shares its budget can restart several ad sets at once. Adding an ad set to it does not restart the others.

## How many ad sets

```text
results a week per ad set = weekly budget of the ad set / cost per result
```

Invented example: 210 EUR a week, 15 EUR per booking, 14 bookings a week. One ad set is already under 50. Splitting it in three gives three ad sets that learn from 4 or 5 bookings each.

When the number is too low, in this order:

1. Merge ad sets that differ only by age, interest, language or placement. Breakdowns give the detail afterwards.
2. Widen the audience.
3. Optimise for an earlier, more frequent event (add to cart, form started), and keep judging on the final one. This plugin's rule of thumb, not Meta's: under about 10 final results a week, take the event one step earlier if it is counted and really leads to sales; from 10 up, stay on the final one.
4. Raise the budget, only if the user decides it.

Many small businesses will never reach 50 a week. That is workable: keep one ad set, touch it rarely, judge over a month, and do not present "learning limited" as a disaster.

Reasons to separate: different objectives, different countries or languages with different offers, new customers against existing ones, a budget that must be guaranteed to one product.
