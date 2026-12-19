---
name: shop-ads
description: GMV Max for TikTok Shop - product and LIVE campaigns, what its return on investment really includes, exclusivity rules, automatic budget increases, target and reading
when-to-use: The business sells through TikTok Shop, or the account shows GMV Max or old shopping campaigns
---

# TikTok Shop: GMV Max

Verified: 2026-12-12 | Refresh: 30d | Sources: https://business-api.tiktok.com/portal/docs/migrate-to-gmv-max-campaigns/v1.3, https://business-api.tiktok.com/portal/docs/create-gmv-max-campaigns/v1.3, https://business-api.tiktok.com/portal/docs/create-a-gmv-max-campaign/v1.3, https://business-api.tiktok.com/portal/docs/update-a-gmv-max-campaign/v1.3, https://ads.tiktok.com/resources/help/article/about-product-gmv-max, https://ads.tiktok.com/resources/help/article/how-to-create-product-gmv-max-ads-in-seller-center, https://business-api.tiktok.com/portal/docs/data-latency-for-reports/v1.3

Since the third quarter of 2025, GMV Max is the only campaign type for ads that sell from a TikTok Shop. The older shopping ads linked to a shop can no longer be created or edited through the API. A shop outside TikTok (a website) uses Smart+ Sales instead.

| Type | Does |
|---|---|
| Product GMV Max | Chooses products, posts and placements to sell the whole shop or up to 50 chosen products |
| LIVE GMV Max | Brings people to one account's live sale |

TikTok's help page lists Product GMV Max for the United States, the United Kingdom, Indonesia, Malaysia, the Philippines, Thailand, Vietnam and Singapore. The page is old: the shop's own status, read with `gmv_max_store_list_get`, decides.

## Its return is not an advertising return

TikTok attributes to the campaign **all orders of the promoted products**: those from the ads, from organic posts and from affiliates, in a one-day window. So:

- A return of 6 does not mean that one euro of advertising brought six. Part of these sales existed before.
- The return can look excellent on the first day of a product that already sold well.
- Judge with the shop's total: sales and margin of these products in the 4 weeks before and after, season aside. Extra margin minus ad spend is the answer to "does it pay?".
- Affiliate videos are included by default when TikTok chooses the videos. Their orders cost a commission on top of the ad: count it.

## The target

`roas_bid` is the return wanted: gross revenue of the promoted products divided by cost. Compute the floor before accepting TikTok's recommendation (`gmv_max_bid_recommend_get`):

```text
break-even return = price / (price - product - delivery - shop fees - affiliate commission)
```

Invented example: 30 EUR, with 12 of product and delivery, 3 of fees, 3 of commission, leaves 12. Break-even is 2.5. As the figure includes sales that would have come anyway, aim above it. Too high a target, and the campaign spends little.

## Four traps

| Trap | Consequence | Do |
|---|---|---|
| **One ad account per shop** | Giving the permission to another account switches off every GMV Max campaign of the first | Never call `gmv_max_exclusive_authorization_create` unless the user asked for exactly that |
| **One campaign per product** | Creating one can pause other shopping ads using the same products, in any account | List what runs first: `gmv_max_campaign_get`, `gmv_max_store_shop_ad_usage_check_check` |
| **Budget that raises itself** | With `auto_budget` or `promotion_days`, each increase is 50% by default, up to 10 times a day | Leave both off, unless the user accepts the real maximum |
| **No "off" at creation** | It starts at its start time | Set a start time that leaves you time to read it back |

On the third: a 50 EUR daily budget with ten increases of 50% of the first amount reaches 300 EUR in a day, and TikTok does not say whether increases add to each other or multiply. `promotion_days` also lowers the target by 10 to 30% on the platform's sale days. Merely sending this object turns it on.

## Create and stop

1. `gmv_max_store_list_get`: the shop, and which ad account holds the permission.
2. `store_product_get`: products available and not already used. Check stock and margin, not only sales.
3. `gmv_max_identity_get`: accounts whose posts may be used. No account: product images are used.
4. `campaign_gmv_max_create`: daily budget, target, `schedule_type` `SCHEDULE_START_END` with an end date, automatic increases off.
5. `campaign_gmv_max_info_get`: read everything back before the start time.

Stop with `campaign_status_update`. Changes go through `campaign_gmv_max_update`. General rules on amounts, UTC times and logging: [change-workflow.md](change-workflow.md).

## Read

`gmv_max_report_get` gives cost, orders, gross revenue and return; its figures can take up to 24 hours. Per-video detail shows which posts carry the sales: these angles are the brief for the next videos. TikTok's diagnosis agent does not cover GMV Max.
