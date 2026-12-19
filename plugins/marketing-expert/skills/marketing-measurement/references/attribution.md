---
name: attribution
description: How each platform decides that a sale is its own - windows, views, models, counting - why the totals never match, and how to read them together without adding them up
when-to-use: Two tools disagree, a platform's return looks too good, or a window or model has to be chosen or explained
---

# Attribution

Verified: 2026-12-12 | Refresh: 30d | Sources: https://www.facebook.com/business/help/460276478298895, https://business.meta.com/news/click-attribution/, https://business-api.tiktok.com/portal/docs/attribution-window-and-event-count/v1.3, https://www.linkedin.com/help/lms/answer/a426359, https://www.linkedin.com/help/lms/answer/a420207, https://support.google.com/google-ads/answer/3123169, https://support.google.com/google-ads/answer/6259715, https://support.google.com/analytics/answer/10597962, https://support.google.com/analytics/answer/10596866

Attribution shares out credit after the fact, by a rule. It does not measure what the ad caused.

## Rules of each platform

| Platform | After a click | After a view | Counting |
|---|---|---|---|
| Meta | 1 or 7 days after a click **on a link** | 1 day after a display; 1 day after another action (like, share, 5 seconds of video) | Chosen per ad set: standard settings, or incremental attribution, a model that predicts which conversions the ad caused |
| TikTok | Up to 28 days | Up to 7 days after a view; up to 7 days after 6 seconds watched | Chosen per ad group, every event or one |
| LinkedIn | 1, 7, 30 or 90 days; **90 by default** | 1, 7, 30 or 90 days; **90 by default** | Last contact. One per member, except purchases and carts. Not deduplicated between ad sets |
| Google Ads | 30 days by default, up to 90 | 1 day after a display; 3 days after an engaged video view | Data-driven or last click; every sale or one per click |
| Analytics | 90 days by default, all known sources | None, except engaged YouTube views | Data-driven by default; direct visits receive nothing unless they are alone |

- The TikTok defaults were not found on a readable official page: read the ad group's setting.
- One LinkedIn page gives 1, 7 or 30 days without mentioning 90. Read the window in the conversion's own settings.
- In March 2026 Meta started to count only link clicks as clicks; likes, shares and saves moved to another line. Do not compare click results before and after without saying so.
- The first-click, linear, time-decay and position models no longer exist in Google Ads or Analytics.

## Why totals exceed sales

Invented month: the ledger has 40 orders, Meta claims 30, Google 25. The sum is 55, so at least 15 orders are claimed by both. Nobody lies: one buyer saw a video, then searched for the name.

Other ordinary reasons: date of the click or date of the sale, refunds not deducted, tax in the value, modelled conversions, refused consent, time zone.

A long window and views raise the count without selling anything more. LinkedIn at 90 days after a simple view will claim customers who were already talking to you.

## Read them together

1. **Ledger**: total orders and new customers. The only total.
2. **Inside one platform**: sort its campaigns. Same window and same model for all the lines compared. Show click results and view results separately when the platform allows it.
3. **Analytics**: the share of each source among visitors who can be measured. Good for e-mail, search and links, unfair to video and displays.
4. **Customers**: one free question at checkout or on the phone, "How did you first hear about us?". With 30 answers a month it already corrects the picture.
5. **Movement**: when a channel's spend changes clearly, does the ledger move in the following weeks? If never, go to [incrementality.md](incrementality.md).

Two or three signs that agree are worth more than one precise figure.

## Choosing a window

Take the real delay between first click and sale (Google Ads shows it in its attribution reports, or use the CRM), and choose the shortest window that contains most sales. Cheap, quick purchases: 7 days after a click is plenty. Long professional sales: 30 to 90 days after a click, and displays judged apart.

Write the choice in `marketing/tracking/plan.md` and keep it. Changing a window changes the results from that day, not the business. In Meta, it also changes whom the ads look for.

## Branded search

Ads shown to people who type the name of the business have the best return in the account, because many would have come anyway. Always put that campaign on its own line, and never let it carry the average of the others.
