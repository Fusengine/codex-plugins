---
name: change-workflow
description: Real maximum of a TikTok budget, dates in UTC, creating a campaign switched off, switching on, editing, checking, stopping and undoing
when-to-use: Any request that creates or changes something in the TikTok ad account
---

# Change Workflow

Verified: 2026-12-12 | Refresh: 30d | Sources: https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-campaign/v1.3, https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-ad-group/v1.3, https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-ad/v1.3, https://business-api.tiktok.com/portal/docs/update-an-upgraded-smart-campaign/v1.3, https://business-api.tiktok.com/portal/docs/budget/v1.3, https://business-api.tiktok.com/portal/docs/available-tools-in-tiktok-for-business-mcp-server/v1.3, https://ads.tiktok.com/resources/help/article/budget, https://ads.tiktok.com/resources/help/article/budget-best-practices, https://ads.tiktok.com/resources/help/article/about-dynamic-daily-budget. No call was run for this page.

How to act, log and report a write is in `marketing-connect`, `acting-on-request.md`. This page adds what is particular to TikTok. It describes Smart+; manual campaigns use the same steps with `campaign_*`, `adgroup_*`, `ad_*`, and GMV Max has its own page ([shop-ads.md](shop-ads.md)).

## Hold the amount

| Budget type | In the API | One day | In total |
|---|---|---|---|
| Lifetime | `BUDGET_MODE_TOTAL` | No daily limit | The amount, at most |
| Dynamic daily | `BUDGET_MODE_DYNAMIC_DAILY_BUDGET` | Up to 125% | 7 times the amount per week, Sunday to Saturday |
| Daily | `BUDGET_MODE_DAY` | The amount, at most | The amount times the number of days |

- "300 EUR until the 20th": lifetime budget 300, with an end date. The type cannot be changed afterwards.
- **Minimum.** TikTok's API page gives 20 USD a day for a campaign and for an ad group; its help page gives more than 50 USD for a campaign. The equivalent applies in other currencies. A lifetime budget at ad group level must cover the daily minimum times the number of days: 300 EUR cannot be spread over 30 days there. If the amount is refused, shorten the period or explain; never raise the amount yourself.
- **Automatic increases stay off**: `budget_auto_adjust_strategy` `UNSET`. `AUTO_BUDGET_INCREASE` may add 20% up to 10 times a day, `SCALE_BUDGET` adds the sum given when the cost target is met. Either can exceed what the user asked for. Both are open to selected accounts only.
- Amounts are in the account's currency, not in cents: 300 is 300. This is the opposite of Meta.

Compute and report the maximum total before switching on.

## Hold the period

The dates are on the **ad group**: `schedule_type` `SCHEDULE_START_END`, with start and end in **UTC**. Convert from the user's time zone: 20 December 23:59 in Paris is 22:59 UTC. With `SCHEDULE_FROM_NOW`, it runs until someone stops it: use it only when the user asked for no end.

## Before the first call

| Check | Why |
|---|---|
| Account, amount, period known | One missing: ask that one question |
| A TikTok account is linked: `identity_get` | No ad on TikTok without it |
| Spark code valid beyond the end date | The ad would stop |
| Results are counted | Say it if not; launch anyway if the user asked |
| Page opens fast on a phone, same price and offer as the video | Paid clicks on a wrong page |
| Claims, music rights, AI and commercial disclosure | `marketing-compliance` |
| Video format | `marketing-creative`, platform specs |

## Create, switched off

| # | Step | Tool | Set explicitly |
|---|---|---|---|
| 1 | Campaign | `smart_plus_campaign_create` | `operation_status` `DISABLE`, objective, budget and its type, `budget_auto_adjust_strategy` `UNSET`, a new `request_id` |
| 2 | Ad group | `smart_plus_adgroup_create` | Event, place, age, windows, dates in UTC, `UNSET` again when the budget is here |
| 3 | Videos | `file_video_ad_upload`, or `identity_video_get` for posts | - |
| 4 | Ad | `smart_plus_ad_create` | TikTok account, texts, link, `dark_post_status`, AI disclosure |
| 5 | Preview | `smart_plus_ad_preview` | - |
| 6 | Read back | `smart_plus_campaign_get`, `_adgroup_get`, `_ad_get` | Compare each line with the request |

**Why step 1 matters:** campaign, ad group and ad are all created as `ENABLE` when nothing is said. With the campaign off, the two other levels can stay on and nothing is spent.

**After a timeout,** look before sending again: `smart_plus_campaign_get`, `_adgroup_get` or `_ad_get`, by name. Only if it is absent, send the call again with the same `request_id`. That id is not enough by itself: for GMV Max, TikTok states that it blocks duplicates for 10 seconds only, and the creation of an ad has none. One operation every 5 seconds at most on a given ad.

## Switch on

Only if the request says launch, activate, publish or run.

1. `smart_plus_campaign_status_update` to `ENABLE`.
2. Read back the status of the three levels, the budget, `current_budget` and the dates. An ad in review does not deliver yet: "on, under review" is the honest result.
3. Log the amount, the end date in local time and the maximum total.

## Change a live campaign

Read the present value and log it; change only the field asked for; read back the value and the status.

| Change | Tool | Note |
|---|---|---|
| Budget of the campaign | `smart_plus_campaign_update` | Takes effect on live delivery |
| Budget of an ad group | `smart_plus_adgroup_budget_update` | Same |
| Dates, audience, bid | `smart_plus_adgroup_update` | May restart learning |
| New videos | `smart_plus_ad_update`, or a new ad in the same ad group | Keep the old ones running |
| One video off | `smart_plus_ad_material_status_update` | The others go on |

- **Lowering:** the new budget must be at least 105% of what is already spent. Below that, switch off instead.
- **Raising:** TikTok advises at most 40% at a time during learning, 30% after, and two days between changes; another of its pages says 50% after learning. A user who asks for a given amount gets it in one change, with a word on the risk. Steps are for raises left to your judgement.
- Pausing during learning disturbs it. Do it when asked or when money is wasted, not to "let it rest".

## Check the result

| When | Read | Normal | Act |
|---|---|---|---|
| Right after | Status, budget, dates | Matches the request | Correct what does not |
| Next day, after noon UTC | Review, spend, first clicks, events | Spend between zero and 125% of a dynamic daily budget | Refused: reason, correction, `smart_plus_ad_appeal` only if the refusal is wrong. No spend: balance, then cost target too low, then audience |
| After 7 full days | Results, cost per result | Unstable below 25 results | Nothing, unless spend passed 3 times the allowed cost without a result: report it |
| End | Total spent against the amount given | At or under it | Report with the rules of [audit.md](audit.md) |

You cannot wait in place. Put the dates of the next checks in the report and in `marketing/actions.md`.

## Stop

- Smart+: `smart_plus_campaign_status_update` to `DISABLE`. Manual and GMV Max: `campaign_status_update`. Read back the status and today's spend.
- If the tool refuses, the user switches it off in TikTok Ads Manager, or in Seller Center for GMV Max. Say it at once: money is being spent.
- Do not delete to stop: the history goes with it.

Stop without being asked only to undo your own error. Any other alarming finding is reported immediately, and the user decides.

## Undo

| Done | Way back |
|---|---|
| Campaign switched on | Switch off. The money spent is not returned |
| Budget, dates, bid | Old value from the log, subject to the 105% rule |
| Post used as a Spark Ad | Remove the ads that use it, then the authorisation can be lifted. A private post made public has been seen |
| Video pushed to the profile | The account's owner deletes it in TikTok |
| Shop permission moved | Give it back; whether the paused campaigns can be switched on again was not checked |
