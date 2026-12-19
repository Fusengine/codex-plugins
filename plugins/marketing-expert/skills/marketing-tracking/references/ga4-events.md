---
name: ga4-events
description: The few Google Analytics 4 events a small business needs, their parameters, key events against Google Ads conversions, settings that distort sources, and the reports to read through Treg
when-to-use: Setting up or checking Google Analytics 4, or reading results per campaign
---

# GA4 Events

Verified: 2026-12-12 | Refresh: 90d | Sources: https://developers.google.com/analytics/devguides/collection/ga4/reference/events, https://support.google.com/analytics/answer/9267568, https://support.google.com/analytics/answer/9216061, https://support.google.com/analytics/answer/9756891, https://support.google.com/analytics/answer/12313109, https://support.google.com/analytics/answer/10597962, https://support.google.com/analytics/answer/10327750, https://support.google.com/analytics/answer/10104470, https://developers.google.com/analytics/devguides/collection/protocol/ga4, https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema, https://github.com/superdesigndev/treg (`src/treg/catalog/google-analytics.yaml`)

Analytics compares all sources in one place. It is not the ledger: refused consent and blocked scripts are missing from it.

## Which events

Use Google's names; its reports recognise them.

| Business | Result | Steps before it, for diagnosis |
|---|---|---|
| Shop | `purchase` | `view_item`, `add_to_cart`, `begin_checkout` |
| Booking | `purchase` if paid online, otherwise `generate_lead` | `begin_checkout` |
| Quote, appointment | `generate_lead`, then `qualify_lead` and `close_convert_lead` when the CRM can send them | Form opened |
| Subscription, trial | `sign_up`, then `purchase` | - |

Page views, scrolls and outbound clicks are collected by Analytics itself (enhanced measurement): do not build them.

`purchase` needs `transaction_id`, `value`, `currency` and `items`.

- `value` is the price of the items **without tax and delivery**, as Google defines it. The ledger often includes both: convert before comparing.
- `transaction_id` is unique per order and never an empty text: Analytics keeps one purchase for all those sent with an empty id. Two with the same id count once.
- A refund is sent with `refund` and the same id. Otherwise the report keeps the sale.
- No name, e-mail or phone in an event, an id or a page address.

## Key event or conversion

In Analytics, the action that matters is marked as a **key event**. A **conversion** is what Google Ads uses, created from a key event or from its own tag. Mark one or two key events, the results only. If Google Ads already has its own tag for the sale, the one created from Analytics stays secondary there (it is by default).

Key events are attributed with a data-driven model by default, and look back 90 days (30 for first visits). Changing the model rewrites the past in reports: note the date in the plan.

## Settings that distort sources

| Setting | Symptom when it is wrong |
|---|---|
| Unwanted referrals: payment provider, booking tool on another domain | Sales attributed to the payment provider |
| Cross-domain measurement, when the shop is on another domain | A new visit starts at checkout |
| Internal traffic filtered | The team's orders and tests inflate results |
| Time zone and currency of the property | Days and totals do not match the ledger |
| Link with Google Ads, auto-tagging on | Google campaigns appear without a name |

## Server events

The Measurement Protocol completes the tag, it does not replace it, and it returns no error for a malformed event: validate on Google's validation server first. Google now recommends its Data Manager API for new server integrations (page cited above).

## Read results through Treg

`google-analytics.report`, with the property id from `marketing/accounts.md`. Example of a body, last 28 full days, result per campaign:

```json
{
  "dateRanges": [{ "startDate": "28daysAgo", "endDate": "yesterday" }],
  "dimensions": [{ "name": "sessionSourceMedium" }, { "name": "sessionCampaignName" }, { "name": "eventName" }],
  "metrics": [{ "name": "keyEvents" }, { "name": "purchaseRevenue" }],
  "dimensionFilter": { "filter": { "fieldName": "eventName", "stringFilter": { "matchType": "EXACT", "value": "purchase" } } }
}
```

- Stop at yesterday: today is incomplete.
- Sessions are asked for in a second call, without `eventName`.
- Analytics removes a purchase that comes twice with the same id, so a double that exists elsewhere may not show here: look for it in the ad platforms.
- An impossible combination of dimension and metric fails the whole call: check with `google-analytics.metadata`.
- `(not set)` or `(direct)` is an answer: the source is unknown. Do not spread it over the campaigns.
