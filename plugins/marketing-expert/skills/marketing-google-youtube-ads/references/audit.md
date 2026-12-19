---
name: audit
description: Auditing a Google Ads account - the queries to run or the exports to ask for, reading order, problem or noise, what to change first
when-to-use: The user asks for an audit or why costs rose, or before advising on an existing account
---

# Google Ads Audit

Verified: 2026-12-12 | Refresh: 30d | Sources: https://developers.google.com/google-ads/api/fields/v26/campaign, https://developers.google.com/google-ads/api/fields/v26/search_term_view, https://developers.google.com/google-ads/api/fields/v26/campaign_search_term_view, https://developers.google.com/google-ads/api/docs/change-event, https://developers.google.com/google-ads/api/docs/performance-max/reporting, https://developers.google.com/google-ads/api/fields/v26/campaign_budget, https://support.google.com/google-ads/answer/17061251, https://support.google.com/google-ads/answer/13020501, https://support.google.com/google-ads/answer/16260130

Reads only. The field names below were compared with Google's reference; the queries themselves were not run on an account.

## Queries

Same text for `google-ads.query` (Treg) as body `query`. Google's `search_search` takes the same elements separately: resource, fields, conditions, orderings, limit. Divide each `..._micros` by 1,000,000. A refused field: ask `metadata_get_resource_metadata`, or remove it.

**1. Campaigns**, last 30 days, then the 30 before:

```sql
SELECT campaign.id, campaign.name, campaign.advertising_channel_type, campaign.bidding_strategy_type,
       campaign.primary_status, campaign.primary_status_reasons, campaign.end_date_time,
       campaign_budget.period, campaign_budget.amount_micros, campaign_budget.total_amount_micros,
       campaign_budget.explicitly_shared,
       campaign.target_cpa.target_cpa_micros, campaign.maximize_conversions.target_cpa_micros,
       campaign.ai_max_setting.enable_ai_max, campaign.network_settings.target_content_network,
       campaign.geo_target_type_setting.positive_geo_target_type,
       metrics.cost_micros, metrics.clicks, metrics.conversions, metrics.conversions_value,
       metrics.all_conversions, metrics.search_budget_lost_impression_share
FROM campaign
WHERE segments.date DURING LAST_30_DAYS AND campaign.status = 'ENABLED'
ORDER BY metrics.cost_micros DESC
```

**2. Conversion actions**: the query of [verification.md](../../marketing-tracking/references/verification.md).

**3. Search terms** of Search campaigns:

```sql
SELECT campaign.name, ad_group.name, search_term_view.search_term, search_term_view.status,
       segments.search_term_match_type, metrics.cost_micros, metrics.clicks, metrics.conversions
FROM search_term_view
WHERE segments.date DURING LAST_30_DAYS
ORDER BY metrics.cost_micros DESC
LIMIT 200
```

For Performance Max, replace the resource by `campaign_search_term_view`, the term by `campaign_search_term_view.search_term`, and remove the ad group, the status and the match type.

**4. Channels**: query 1 reduced to `campaign.name`, `segments.ad_network_type`, cost, clicks and conversions.

**5. Who changed what**, 30 days at most:

```sql
SELECT change_event.change_date_time, change_event.user_email, change_event.change_resource_type,
       change_event.changed_fields
FROM change_event
WHERE change_event.change_date_time >= '<YYYY-MM-DD>' AND change_event.change_date_time <= '<YYYY-MM-DD>'
ORDER BY change_event.change_date_time DESC
LIMIT 200
```

It returns e-mail addresses: do not copy them into the report.

**Without a connection**, ask for these tables, 30 days, downloaded as CSV: campaigns with cost, conversions, value, bid strategy, budget and status; search terms; conversion actions; channel performance for Performance Max; and captures of the campaign settings.

## Read in this order

1. **Counting.** Two primary actions for one sale? A primary action that is only a click or a page? Google's conversions against the ledger.
2. **Money without purpose.** Enabled campaigns nobody follows, no end date on a short offer, search partners (included by default) or the Display Network left on, clicks outside the area served.
3. **Own name.** Separate its cost and its results from everything else. The rest is the true account.
4. **Terms.** Add up the cost of terms that will never buy. One figure in euros speaks more than a list.
5. **Target and budget.** Real cost per conversion against the target and against the allowed cost. A campaign limited by budget whose target is far above its real cost has been drifting since August 2026.
6. **Automation.** AI Max, final URL expansion, generated texts, auto-applied recommendations: chosen by someone, or on by default?
7. **Ads and pages.** Expensive keywords with a part "below average".
8. **Changes.** Place each break in the curve beside the change log before inventing a cause.

## Problem or noise

Same tests as elsewhere ([test-statistics.md](../../marketing-measurement/references/test-statistics.md)). Three traps of Google Ads:

- **Late conversions.** The last days always look bad. Leave out a period equal to the usual delay between click and sale.
- **Fractions.** With data-driven attribution, 0.4 conversion is a share of credit, not a sale. Add up before judging.
- **Terms taken one by one.** 40 clicks without a sale mean nothing at a 2% conversion rate: it happens 45 times in 100. Judge terms by intention, in groups.

## What to change first

| # | Finding | Change |
|---|---|---|
| 1 | Sale not counted, or counted twice | `marketing-tracking`; no budget decision meanwhile |
| 2 | Pure waste: wrong country, dead page, foreign terms | Location, page, negatives |
| 3 | Own name mixed with the rest | Its own campaign; excluded elsewhere, Performance Max included |
| 4 | Target out of date and limited by budget | Target at the real cost, then the budget |
| 5 | Too many campaigns for the number of results | Merge |
| 6 | Automation nobody chose | Decide each switch |
| 7 | Good terms, weak ads or page | `marketing-creative`, `marketing-landing-cro` |
| 8 | Campaign under the allowed cost and limited by budget | Raise by steps, read after two cycles |
| 9 | Everything above is sound | Change nothing, and say so |

Three changes at most, each with its figure, the place to click, the expected effect and the date to read again. Write them in [audit-report.md](templates/audit-report.md). An audit applies nothing: changes wait for a request.
