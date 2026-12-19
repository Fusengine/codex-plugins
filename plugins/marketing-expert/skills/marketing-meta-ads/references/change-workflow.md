---
name: change-workflow
description: Creating, activating, editing, checking, stopping and undoing a Meta campaign, with what starts spending at each step and what to read back
when-to-use: Any request that creates or changes something in the ad account
---

# Change Workflow

Verified: 2026-12-12 | Refresh: 30d | Sources: https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-tools-ad-creation-and-management, https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-rules-best-practices, https://www.facebook.com/business/help/1456422242197840, https://developers.facebook.com/documentation/ads-commerce/marketing-api/reference/ad-campaign-group, https://developers.facebook.com/documentation/ads-commerce/marketing-api/reference/ad-campaign, https://www.facebook.com/business/help/190490051321426, https://www.facebook.com/business/help/316478108955072, https://github.com/superdesigndev/treg (`src/treg/catalog/meta-ads.extended.yaml`). No call was run for this page.

How to act, log and report a write is in `marketing-connect`, `acting-on-request.md`. This page adds what is particular to Meta.

## Before the first call

| Check | Why |
|---|---|
| Account, amount, period all known | One missing: ask that one question |
| Maximum total computed ([budget-bidding.md](budget-bidding.md)) | It is what the user accepts to pay |
| Results are counted | Launching on a blind account buys nothing to learn from. Say it; launch anyway if the user asked |
| Page opens on a phone, price and offer match the ad | Paid clicks on a wrong page |
| Special category, EU advertiser and payer ([audiences.md](audiences.md)) | Refusal |
| Claims, rights, disclosure | `marketing-compliance` |
| Sizes and lengths | `marketing-creative`, platform specs |

## Create

| # | Step | Meta's server | Treg, level manage |
|---|---|---|---|
| 1 | Campaign: objective, special category, shared budget if any | `ads_create_campaign` | `meta-ads.x.campaign-create` |
| 2 | Ad set: place, audience, event, dates, budget if not shared | `ads_create_ad_set` | `meta-ads.x.adset-create` |
| 3 | Creative: Page, image or video, text, link | `ads_create_creative` | `meta-ads.x.adcreative-create` |
| 4 | Ad | `ads_create_ad` | `meta-ads.x.ad-create` |
| 5 | Preview in each placement | `ads_get_ad_preview` | `meta-ads.x.ad-previews` |
| 6 | Read all of it back, before activating | `ads_get_ad_entities` | `meta-ads.x.campaign`, `.adset`, `.ad` |

- Not stated in the request, keep the default and report it: all placements open, standard pacing, highest volume, default attribution setting, start on the next full day, one ad set. Budget on the campaign even with one ad set, so that Advantage+ can be on.
- The Page and the Instagram account shown: take them from `marketing/accounts.md`; several possible ones, ask.
- Meta's server creates everything paused. Through Treg, send `status` `PAUSED` at the three levels yourself.
- To turn an existing Instagram post into an ad: `ads_get_ig_media`, then `ads_boost_ig_post`. Its page does not say whether that ad starts paused: read the tool's description and set its budget and dates in the same call.
- Media: `ads_get_ad_images` and `ads_get_ad_videos` list what is already in the account. Meta's help page says the server can upload files, its tool list names no tool for it: look in your own tool list, and if there is none, ask the user to add the file in Ads Manager.
- A step fails: keep what was created, paused, and note the ids. Start again from that step, not from zero.

## Activate

Only if the request says launch, activate, publish or run.

1. Activate the ad, then the ad set, and the **campaign last**. Nothing spends until the last one: it is the single switch.
2. Read back `status` and `effective_status` at the three levels, budget, start, end. An ad under review does not deliver yet: "activated, under review" is the honest result.
3. Log the amount, the end date and the maximum total.

## Change a live campaign

1. Read the present value, write it in the log.
2. Change only the field asked for, with `ads_update_entity` or the matching Treg update.
3. Read the field back, and the **delivery status too**. Meta's help page mentions running campaigns being paused automatically when the agent edits them outside draft mode. If it was active before and the request did not ask for a pause, activate it again and say so.

| Change | Starts or raises spending | Restarts learning |
|---|---|---|
| Budget up | Yes, at once | If large |
| Budget down | No | If large |
| End date later | Yes, after the old date | Not in Meta's list |
| New ad in a live ad set | Shares the same budget | Yes |
| Text, image, link of an ad | No | Yes |
| Audience, event, bid strategy | No | Yes |
| Name | No | No |

Several wanted changes on one ad set: make them in one go, so that learning restarts once.

Two requests to challenge in one sentence, then do as asked: editing an ad set every day, and raising a budget on fewer than ten results.

## Check the result

| When | Read | Normal | Act |
|---|---|---|---|
| Right after | Status, budget, dates, link in the preview | Matches the request | Correct what does not |
| Next day | Review result, spend, first clicks, events received | Spend between zero and 175% of a daily budget | Refused: correct. No spend: errors, then audience size, then cost goal too low |
| After 7 full days | Cost per result, number of results | Unstable if still learning | Nothing, unless spend passed 3 times the allowed cost without a result: report it |
| End | Total spent against the amount given | At or under it | Report with [audit.md](audit.md) rules |

You cannot wait in place. Put the dates of the next checks in the report and in `marketing/actions.md`.

## Stop

- **Pause the campaign**: `status` `PAUSED` through `ads_update_entity` or `meta-ads.x.campaign-update`. Its ad sets and ads then show `CAMPAIGN_PAUSED`. Read it back, with today's spend.
- If the tool refuses, the user pauses it in Ads Manager with the switch in front of the campaign. Say it at once: money is being spent.
- What was spent before the pause is still billed. The bill can arrive later.
- After 7 days or more of pause, learning starts again.
- `DELETED` and `ARCHIVED` are not ways to stop.

Stop without being asked only to undo your own error, for example a campaign that you activated with the wrong amount. Any other alarming finding is reported immediately, and the user decides.

## Undo

| Done | Way back |
|---|---|
| Campaign launched | Pause. The money spent is not returned |
| Budget, dates, cost goal | Old value from the log. Learning may restart again |
| Text or image changed | Old creative, still in the account: `ads_get_creatives` |
| Merged ad sets | Old ones stay paused, with their history |
| Customer list uploaded | Delete the audience, after checking which ad sets use it (`ads_get_custom_audience_adsets`) |

## A barrier the user can set

Meta lets a person with full control of the business limit what an agent may do through its server: block creation, block activation, refuse budgets above an amount. In Meta Business Suite: Settings, Integrations, Ads MCP server. It is in limited availability and is presented as a control of that server, so do not count on it for Treg. Suggest it when the user worries about spending; a refusal coming from such a rule is respected, never worked around through another route.
