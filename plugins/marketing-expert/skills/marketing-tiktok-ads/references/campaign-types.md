---
name: campaign-types
description: Smart+, manual, search and GMV Max campaigns, the end of manual creation on 2027-01-01, objectives, learning phase, targeting and bidding on TikTok
when-to-use: Choosing how to build a TikTok campaign, or reading an account that mixes old and new types
---

# Campaign Types

Verified: 2026-12-12 | Refresh: 30d | Sources: https://business-api.tiktok.com/portal/docs/breaking-changes-and-deprecation-timeline/v1.3, https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-campaign/v1.3, https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-ad-group/v1.3, https://business-api.tiktok.com/portal/docs/migrate-to-gmv-max-campaigns/v1.3, https://business-api.tiktok.com/portal/docs/ads-structure/v1.3, https://ads.tiktok.com/resources/help/article/learning-phase, https://ads.tiktok.com/resources/help/article/bidding-strategies, https://ads.tiktok.com/resources/help/article/budget-best-practices, https://newsroom.tiktok.com/tiktok-announces-new-automation-updates-for-advertisers?lang=en

## Which type

| The business wants | Type | Tools |
|---|---|---|
| Orders or actions on its website or app | Smart+, Sales (`WEB_CONVERSIONS`) | `smart_plus_*` |
| Contacts: form, message, call | Smart+, Lead generation (`LEAD_GENERATION`) | `smart_plus_*` |
| App installs or actions | Smart+, App promotion (`APP_PROMOTION`) | `smart_plus_*` |
| Orders in TikTok Shop | GMV Max: [shop-ads.md](shop-ads.md) | `campaign_gmv_max_*`, `gmv_max_*` |
| Visits, views, reach, community interaction | Manual campaign | `campaign_create`, `adgroup_create`, `ad_create` |
| People searching on TikTok | Search campaign: in Ads Manager. The Smart+ version needs TikTok's approval through the API | - |

**Smart+ today** is one creation flow where each part can be automatic or set by hand: targeting, budget, creatives. It is no longer "everything automatic or nothing". API pages call it "Upgraded Smart+"; "Legacy Smart+" is the older one, being retired.

**From 2027-01-01** the API no longer creates or copies manual campaigns for Sales, App promotion and Lead generation, nor ad groups or ads inside them, search campaigns excepted. So:

- Build these three in Smart+ now.
- In an audit, list the manual campaigns with these objectives: adding a new ad to them through the API will fail after that date. Plan a Smart+ successor, and do not switch the old one off while it works.

## Levels

| Level | Holds |
|---|---|
| Campaign | Objective, shared budget when Campaign Budget Optimization is on (the default), special category in the United States and Canada |
| Ad group | Optimisation goal, placements, audience, schedule, attribution windows, bid, budget when not shared |
| Ad | Videos or images, text, button, link, and the TikTok account shown |

Once created, the sales destination and the budget type of a campaign cannot be changed. Choose them carefully: the repair is a new campaign.

## Learning phase

TikTok's help page: results usually get steadier after **about 25 campaign results or 7 days**. Older TikTok guides say 50 conversions; the page above is the current one.

During it, do not pause, do not change budget, bid or targeting, and do not flood the ad group with creatives. One exception: something is broken or the user asks.

Minimum budgets that TikTok recommends (its page advises a daily budget on the ad group), to be compared with what the user can pay:

| Goal | Recommendation | Without a known cost |
|---|---|---|
| Orders, add to cart | 10 times the cost per result | 200 USD |
| App installs | 20 times | 200 USD |
| Page views and other light events | 50 times | 100 USD |

These are the seller's figures, and out of reach for many small businesses. With less, the campaign can run, but it learns slowly: keep one ad group, choose a more frequent event, judge over weeks, and tell the user what the amount can and cannot show.

## Audience

- **Automatic targeting** with firm limits: place, age, language, system, excluded audiences. The usual start.
- Interests and lists can be given as suggestions (`suggestion_audience_enabled`): TikTok may go beyond them.
- **Manual targeting** only for a legal limit, a small area or a test.
- In the United States and Canada, housing, employment and credit ads need a special category, which reduces targeting.

## Bidding

| In Ads Manager | In the API | Use when |
|---|---|---|
| Maximum results | `BID_TYPE_NO_BID` | Default: spends the budget, the cost varies |
| Target cost per result | `BID_TYPE_CUSTOM` | The cost is known from real history. Too low: the campaign barely spends |

## Creatives

TikTok wears videos out quickly. Plan several really different videos per ad group at launch and a renewal rhythm the user can hold; how to test and recognise fatigue is in `marketing-creative`. TikTok describes fatigue as a rising cost per action, falling spend and fewer new people reached.

Automatic enhancements (resizing, music, translation, dubbing) change the video. Check their state at creation and turn off those the user did not ask for, above all dubbing and music.
