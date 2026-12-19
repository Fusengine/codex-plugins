---
name: marketing-google-youtube-ads
description: Use when planning, auditing, building, changing or scaling paid campaigns in Google Ads - Search, AI Max, Performance Max, Demand Gen, YouTube video ads - keywords and negatives, search terms, Quality Score, bid strategy, daily budget, "limited by budget", "Performance Max spends but I don't know where", "should I advertise on Google or YouTube?", from a connected account or an export. Not for organic results, Business Profile or YouTube titles and chapters (seo-expert, $seo:seo-local and $seo:seo-video), ad texts and video specs (marketing-creative), conversion tags (marketing-tracking) or landing pages (marketing-landing-cro).
---

<objective>
Puts the budget first where people already ask for what the business sells, keeps
Google's automation inside limits the owner chose, and judges each campaign on sales
the business can recognise.
</objective>

# Marketing Google and YouTube Ads

## What the agent can do today

| | Google's server `google-ads` | Treg | Neither: the user, in Google Ads |
|---|---|---|---|
| Read campaigns, terms, conversions | `search_search`, `metadata_get_resource_metadata`, `customers_list_accessible_customers` | `google-ads.accounts`, `google-ads.query` | Export in `marketing/imports/` |
| Keyword ideas and volumes | - | `google-ads.google.keywords.ideas`, `google-ads.google.keywords.volume` | Keyword Planner |
| Create an image, text, sitelink, callout | `assets_create_asset`. The asset stays **unattached**: the server cannot link it to a campaign | - | Attach it |
| Upload a video | `assets_upload_video_asset`, unlisted by default | `youtube.youtube.video.upload`, on the channel | - |
| Labels | `labels_manage_labels`, `labels_manage_label_associations` | - | - |
| Daily budget | - | `google-ads.budget.update` | - |
| Create, pause or enable a campaign; keywords, ads, bids, targets, end dates | No | No | Written steps |

So "launch my Google campaign" ends with a set-up sheet the user enters, and you check it by reading the account. Say so at the start, not at the end.

- Google's own server only reaches a real account once the user's Google Cloud project has been given access (Explorer level is the first); Google retired developer tokens on 2026-09-09. Until then it fails with `CLOUD_PROJECT_NOT_APPROVED_FOR_PRODUCTION`.
- Treg's catalog still describes a developer token. Whether its connection works since that date is **Unverified**: make one free read first, and fall back on an export if it is refused.
- Negative keywords exist on the main branch of Google's server, not in version 0.0.6.

Set-up and the rules for any write: [official-ads-mcp.md](../marketing-connect/references/official-ads-mcp.md), [acting-on-request.md](../marketing-connect/references/acting-on-request.md). Amounts in the API are in millionths of the currency.

## Agent Workflow

1. Read `marketing/context.md` (offer, countries, allowed cost, limits), `marketing/accounts.md` (customer id, server), `marketing/tracking/plan.md`.
2. Existing account: read it before advising ([audit.md](references/audit.md)), even for a small question; ten minutes show what the question hides.
3. Past the refresh date of a reference, reopen its source. Google renames settings often.

## Which campaign

| Situation | Start with | Why |
|---|---|---|
| People already search for the product or service | **Search**, on a few precise intentions | The clearest demand, readable word by word |
| Shop with a product feed and sales counted | Search on the main terms, then **Performance Max** | More surfaces, less visibility on where money goes |
| Product nobody searches for yet | **Demand Gen** or YouTube, with a real film and images | It creates demand instead of catching it |
| Be seen again by visitors or customers | Demand Gen on those audiences | - |
| Become known in an area | YouTube reach or views | Judged on reach and later searches, not on sales |
| Less than about 15 results a month affordable | One Search campaign, nothing else | Automation has nothing to learn from |

Do not open Performance Max first on an account that has never counted a sale.

## Decisions, in this order

1. **Is the sale counted once, as a primary conversion?** Bidding learns from it. If not: `marketing-tracking`.
2. **Own name apart.** Searches for the business's name are excluded from the other campaigns. If they are bought at all, it is in their own campaign, reported separately.
3. **Campaign type**, table above.
4. **Where and who**: presence, not "presence or interest", for a local business ([search.md](references/search.md)).
5. **What Google may change alone**: pages, texts, terms, networks ([pmax-demand-gen.md](references/pmax-demand-gen.md), [search.md](references/search.md)). Write each choice down.
6. **Bid strategy and target**, then the **budget**, total or daily (below).
7. **Ads and assets** ([quality-assets.md](references/quality-assets.md)).

## Budget and bids

| Budget | Google never charges more than | Choose it for |
|---|---|---|
| **Campaign total**, with start and end dates (3 to 90 days; up to a year for Demand Gen and YouTube) | The total | "500 EUR until the 31st". Chosen when the campaign is created, and cannot be changed to the other type afterwards |
| **Daily average** | Twice the amount on one day, 30.4 times in a month | Spending that goes on. "300 EUR a month" is 300 / 30.4 = 9.87 EUR a day |

Budget for a test: allowed cost per result x the number of results needed to judge. Google advises looking at 30 conversions or more. The owner's budget buys fewer: keep his budget, put it all on one campaign and the surest intentions, and judge on the quality of the searches; the cost per result is then an indication.

| Strategy | When | Trap |
|---|---|---|
| Maximize conversions | Start, with a budget you accept to see spent whole | It spends everything, whatever the cost per result |
| Target CPA (average cost per conversion) | The allowed cost is known, and recent results are near it | Set far below the real cost, it stops spending |
| Target ROAS (value / cost) | Orders of very different values, values counted correctly | For Search, Google advises 15 conversions in 30 days first |
| Maximize clicks | No conversion can be counted yet | It looks for clicks, not for buyers |

**Since 17 August 2026**, a campaign that is limited by budget and has a target aims at that target instead of beating it. A campaign with a target of 40 EUR that was really getting results at 20 will drift towards 40. Set the target to the real cost of the last month, if that is what the business wants to keep.

**After a change.** On Search, changing a budget or a target no longer shows "Learning"; a new strategy, goal or structure does, for 7 days at most. Results settle in one or two conversion cycles. Read after two cycles or two weeks, whichever is longer. Google's Demand Gen guide is stricter: no change before 50 conversions, then 15% a week at most.

## Change on request

Daily budget through Treg: read the current amount and the campaign's end date, send with `validateOnly` true, then for real, read back, log. Read `campaign_budget.explicitly_shared` and `campaign_budget.period` first: a shared budget changes for all its campaigns, and a total budget is not changed this way.

Everything else: give the set-up sheet, campaign by campaign, with the field names as Google shows them; ask for it to be saved paused; read the account and compare; then say it can be enabled.

## What to tell the owner

How much went to people who were looking for the business by name, how much to new ones, and what a new customer cost. Which searches were paid for nothing. What Google decides alone, and what you limited. The next change, its cost, and when you will read it.

## Sources of this page

Verified: 2026-12-12 | Refresh: 30d | https://developers.google.com/google-ads/api/docs/developer-toolkit/mcp-server, https://developers.google.com/google-ads/api/docs/api-policy/access-levels, https://github.com/superdesigndev/treg (`src/treg/catalog/google-ads.yaml`), https://support.google.com/google-ads/answer/10486938, https://support.google.com/google-ads/answer/6385083, https://support.google.com/google-ads/answer/6268632, https://support.google.com/google-ads/answer/6268637, https://support.google.com/google-ads/answer/7381968, https://support.google.com/google-ads/answer/13020501, https://support.google.com/google-ads/answer/17061251, https://support.google.com/google-ads/answer/16797388

## Versions

```yaml
google-ads-api: "v26 in Google's documentation, v25 in Treg's catalog (read 2026-12-12)"
google-ads-mcp: "0.0.6"
```

## Reference Guide

| Topic | Reference | When to consult |
|---|---|---|
| **Search** | [search.md](references/search.md) | Keywords, match types, negatives, AI Max, location |
| **Performance Max, Demand Gen** | [pmax-demand-gen.md](references/pmax-demand-gen.md) | Automated campaigns, controls, what they show |
| **YouTube** | [youtube-video.md](references/youtube-video.md) | Video campaigns and how views are counted |
| **Quality and assets** | [quality-assets.md](references/quality-assets.md) | Quality Score, Ad Strength, recommendations |
| **Audit** | [audit.md](references/audit.md) | Queries, reading order, what to change first |

| Template | Goes to |
|---|---|
| [audit-report.md](references/templates/audit-report.md) | `marketing/audits/YYYY-MM-DD-google.md` |
