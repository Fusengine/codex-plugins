---
name: marketing-tiktok-ads
description: Use when auditing, building, changing, pausing or scaling paid campaigns on TikTok - account audit, Smart+ campaigns, Spark Ads from your own or a creator's post, TikTok Shop and GMV Max, search ads, budgets, learning phase, "my TikTok ads stopped working", "put 300 euros behind this video" - from a connected TikTok for Business account or from an Ads Manager export. Not for connecting the account (marketing-connect), pixel and Events API setup (marketing-tracking), scripts and format specs (marketing-creative), finding and contracting creators (marketing-influencer), organic posts (marketing-organic-social) or test statistics (marketing-measurement).
---

<objective>
Reads a TikTok ad account, separates real problems from noise, then builds or changes
Smart+, Spark Ads and GMV Max campaigns inside the account, amount and period the user
gave, knowing that TikTok creates everything switched on unless told otherwise.
</objective>

# Marketing TikTok Ads

## Agent Workflow

1. Read `marketing/context.md`: offer, countries, goal, **allowed cost per result**, limits. Read `marketing/accounts.md`: advertiser id, sign-in date (TikTok's connection lasts 30 days). Missing allowed cost: compute it with `marketing-method` if margins are known; otherwise judge the account against its own past and say so.
2. Find the route to the data:

| Available | Read | Change |
|---|---|---|
| TikTok's server `tiktok-ads` | Yes | Yes |
| Treg | No: its TikTok Ads tools cannot be connected | No |
| Nothing connected | An export in `marketing/imports/` | The user, in TikTok Ads Manager, from your written steps |

3. The tool names here come from TikTok's public list; TikTok adds and removes some nearly every month. Ask the server for a tool's parameters before the first call, and reopen the source of any reference past its refresh date.

Connecting, and the rules for any write, are in `marketing-connect`.

## Which page for which request

| Request | Do |
|---|---|
| "Audit my account", "why did it stop working?" | [audit.md](references/audit.md), then [audit-report.md](references/templates/audit-report.md). Reads only |
| "Create a campaign" | [campaign-types.md](references/campaign-types.md), then [change-workflow.md](references/change-workflow.md) |
| "Put money behind this video", "use this creator's video" | [spark-ads.md](references/spark-ads.md), then [change-workflow.md](references/change-workflow.md) |
| "Sell my TikTok Shop products" | [shop-ads.md](references/shop-ads.md) |
| "Raise, lower, stop" | [change-workflow.md](references/change-workflow.md) |

## Decisions that change the result

In this order:

1. **Is TikTok the right place?** Without someone who can film, or a source of creator videos, the campaign starves within weeks. Say so before spending, once.
2. **Is the result counted correctly?** Compare TikTok's count with the shop or the booking tool.
3. **Objective**: the result closest to the money. Shop products go to GMV Max, orders on a website to Sales.
4. **The video and the account that shows it.** The first seconds decide most of the cost. Ads in the TikTok feed now come from a TikTok account: check that one is linked.
5. **One campaign, one ad group, several different videos**, until results are numerous enough to split.
6. **Budget and end date**, with every automatic increase off unless requested.

## What starts spending

| Action | Effect |
|---|---|
| Creating a campaign, an ad group or an ad through the API tools | **Created switched on by default.** Send `operation_status` `DISABLE` on the campaign |
| Creating a GMV Max campaign | No switch at creation: it starts at `schedule_start_time` |
| `smart_plus_campaign_status_update` or `campaign_status_update` to `ENABLE` | Spends once the ad is approved and the start time passed |
| Raising the budget of a live campaign or ad group | Spends more at once |
| Automatic budget increase, promotion days | Spends above the budget you typed, without another call |

"Create" leaves the campaign off. "Launch" or "activate" covers switching it on.

## What to say to the business owner

- The answer first: is the money well used, and what is the one thing to change.
- Each figure with its period, currency and who counted it. For TikTok Shop, say that the platform's return includes sales made without the ad.
- The range when results are few: "6 orders, too few to say this video is worse".
- How many new videos the plan needs, and who will film them.
- What you did not touch, and the date to look again.

## Versions

```yaml
tiktok-api-for-business: "v1.3"
tiktok-mcp-server: "changelog read up to December 2026"
```

## Reference Guide

| Topic | Reference | When to Consult |
|---|---|---|
| **Types** | [campaign-types.md](references/campaign-types.md) | Smart+ or manual, objective, learning phase, targeting, bidding |
| **Spark Ads** | [spark-ads.md](references/spark-ads.md) | Advertising with a real post, authorisation codes, what cannot be undone |
| **Shop** | [shop-ads.md](references/shop-ads.md) | GMV Max, what its return on investment includes, its traps |
| **Audit** | [audit.md](references/audit.md) | Order of reads, problem or noise, what to change first, audit from an export |
| **Changes** | [change-workflow.md](references/change-workflow.md) | Amount, dates in UTC, creating, switching on, checking, stopping |
| **Report** | [audit-report.md](references/templates/audit-report.md) | Writing the audit |

## Best Practices

### DO
- Read back the status after every creation, even when you asked for "off"
- Convert start and end times to UTC, and say the local time in the report
- Compare videos inside the same ad type: Spark Ads and other ads do not count clicks the same way

### DON'T
- Call a winner or a loser on a handful of results
- Give a TikTok Shop's ad permission to another account without being asked: it switches off the campaigns of the first one
- Send a creation again after a timeout without looking for it first: that is how duplicates are made
- Take the answer of TikTok's diagnosis agent as a verdict: it is the seller's opinion, to check against the figures
