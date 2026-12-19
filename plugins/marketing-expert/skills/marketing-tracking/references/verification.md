---
name: verification
description: How to prove that a result is counted once - a test result per destination and where to see it arrive, the comparison with the ledger after a week, and the usual faults behind each gap
when-to-use: After any change to tags, before a launch, every month, and when the figures of two tools disagree
---

# Proof

Verified: 2026-12-12 | Refresh: 30d | Sources: https://developers.facebook.com/documentation/ads-commerce/conversions-api/verifying-setup, https://www.facebook.com/business/help/1624255387706033, https://business-api.tiktok.com/portal/docs/events-api-v2-web-setup-verification/v1.3, https://business-api.tiktok.com/portal/docs/event-deduplication/v1.3, https://www.linkedin.com/help/lms/answer/a489395, https://support.google.com/analytics/answer/7201382, https://developers.google.com/analytics/devguides/reporting/data/v1/realtime-api-schema, https://developers.google.com/google-ads/api/fields/v26/conversion_action

A tag that fires proves that something left the page. A result seen in the tool that counts, with the right value, proves the tracking.

## One test result

Agree with the user on how: payment in test mode, a product at a symbolic price, or a real order refunded at once. Note the hour, the amount and the order number. Accept the consent banner first; a refused one hides the event, in Analytics' test view too.

| Destination | Where to see it | Delay stated by the platform |
|---|---|---|
| Ledger | The order itself | - |
| Analytics | DebugView, with Tag Assistant open on the site. Or through Treg: `google-analytics.realtime`, dimension `eventName`, metric `eventCount` | Last 30 minutes |
| Meta | Events Manager, Test events; then Overview | Overview within 20 minutes |
| TikTok | Events Manager, pixel, Test Events. Server events need a `test_event_code`, to be removed afterwards | - |
| LinkedIn | Measure, Conversion tracking: status Active | Up to 24 hours for the tag |
| Google Ads | Goals, Conversions, Summary. Through a query: `conversion_action.name`, `conversion_action.status`, `metrics.conversion_last_received_request_date_time` | Not stated |

For each destination, check four things: **arrived**, **once**, **right value and currency**, **right name**. Then run the refusal test of [consent-mode.md](consent-mode.md). Then reload the confirmation page: nothing new may be counted.

A test order without an ad click will not appear as a result of a campaign: it proves the event, not the attribution. The first real result after a click proves the rest.

No access to a tool: ask the user for a screenshot of that screen, taken after the test, with the hour visible. Write in the plan who saw it.

## Read the settings of Google Ads

Through `google-ads.query` (Treg) or `search_search` (Google's server):

```sql
SELECT conversion_action.name, conversion_action.type, conversion_action.category,
       conversion_action.primary_for_goal, conversion_action.counting_type,
       conversion_action.click_through_lookback_window_days
FROM conversion_action
WHERE conversion_action.status = 'ENABLED'
```

Look for two primary actions on the same sale, a primary action that is not a result (page view, click), and leads counted as "every".

## Compare with the ledger

After 7 days, over the same days and the same time zone, for **all** results, not only those from ads.

| Line | Ledger | Analytics | Meta | TikTok | LinkedIn | Google Ads |
|---|---|---|---|---|---|---|
| Results received, all sources | | | | | | |
| Results attributed to ads | unknown | | | | | |
| Value, same definition | | | | | | |

The first line uses the event count shown in each Events Manager, not the results column of the campaigns. Google Ads only shows results that follow an ad.

| Gap on the first line | Usual cause | Look at |
|---|---|---|
| About double | Two tags, or browser and server without a shared id | Tags on the confirmation page, deduplication screen |
| A little above | Page reloaded, tests, cancelled orders | Ids, refunds, internal traffic |
| Somewhat below | Refused consent, blocked scripts | Compare with the share of visitors who refuse. Often normal |
| Far below | One payment method, device or language leaves by another page | Ledger orders missing from the tool: what do they share? |
| Zero since a date | Site, theme, banner or domain changed | What was changed that day |
| Right number, wrong value | Tax, delivery, currency, cents | One order, line by line |

No universal percentage separates normal from broken. Judge by the cause: a gap you can explain and that stays stable is usable, one you cannot explain is not.

**Duplicates.** Meta shows the rate of deduplicated events and the overlap of ids per event; TikTok the "Server & Browser" count; LinkedIn a server count lower than the tag's. With two routes and no deduplication visible, results are counted twice.

## Write the proof

In `marketing/tracking/plan.md`, per event and destination: date, order number of the test, what was seen, by whom. Captures go in `marketing/evidence/`. A change of site, theme, banner, payment provider or campaign domain cancels the proof: test again.
