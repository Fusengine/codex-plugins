---
name: ad-libraries
description: What the Meta, TikTok, LinkedIn and Google ad libraries contain, for which countries and how long, how to open and search them, and what they cannot tell
when-to-use: Looking up the ads of a competitor or a sector
---

# Ad Libraries

Verified: 2026-12-12 | Refresh: 30d | Sources: https://www.facebook.com/business/help/2405092116183307, https://transparency.meta.com/researchtools/ad-library-tools, https://developers.facebook.com/docs/graph-api/reference/ads_archive/, https://www.tiktok.com/support/faq_detail?id=7636670088171002389, https://ads.tiktok.com/creative/creativeCenter, https://www.linkedin.com/help/lms/answer/a1517918, https://support.google.com/adspolicy/answer/13733850, https://github.com/superdesigndev/treg (`src/treg/catalog/`: `meta-ad-library.yaml`, `adyntel.yaml`, `apify.yaml`)

## What each one holds

| Library | Ads found | Kept | Extra detail |
|---|---|---|---|
| Meta, https://www.facebook.com/ads/library | All active ads, every country | Commercial ads outside the EU and UK: only while active. Shown in the EU or UK: one year after the last impression. Political and social issues: 7 years | EU and UK: total reach, reach by place, age and gender, and the targeting by place, age and gender. Payer: EU only |
| TikTok, https://library.tiktok.com/ads | Ads aimed at the EEA, Switzerland and the UK, seen at least once | One year after the last view | Advertiser, payer, first and last day shown, range of unique viewers, summary of targeting. A second tab lists paid partnerships and promotional posts declared by creators |
| LinkedIn, https://www.linkedin.com/ad-library | Ads run since 1 June 2023 | One year after the last impression | EU targeting: impressions, targeting, dates |
| Google, https://adstransparency.google.com | Ads on Search, YouTube, Gmail and Display, by advertiser or website | Not stated on the page read | EEA countries and Türkiye: targeting and number of recipients |

No commercial ad comes with its spend, click rate or sales in any of them. Meta shows spend for political and social-issue ads only.

TikTok's Creative Center (https://ads.tiktok.com/creative/creativeCenter) is something else: a choice of ads that worked, selected by TikTok, shown with a like count and a click-rate rank. Good for ideas, not for watching one competitor.

## Open them

1. **Browser session**: `browser_open`, then `browser_navigate`, `browser_snapshot`, and `browser_screenshot` for evidence; close the session at the end. A plain `browser_fetch` is not enough: on the date above it was refused by Meta and came back empty for TikTok and Google.
2. **No sign-in.** Never log in to reach more. If the library asks for one or shows a check, stop there and ask the user for captures or an export.
3. **Through Treg**, when the browser is blocked or many ads are needed. Starting points, to confirm with `catalog_get`:

| Library | Tool id | Note |
|---|---|---|
| Meta, official | `meta-ad-library.meta-ads.library.search`, `.advertiser`, `.eu_reach` | Not billed, but needs the token of a person whose identity Meta has confirmed. Commercial ads: EU and UK delivery only. The catalog marks it unverified |
| Meta | `adyntel.meta-ads.library.advertiser`, `apify.meta-ads.library.search` | Paid, third party |
| LinkedIn | `adyntel.linkedin.search.ads.company` | Paid, third party |
| Google | `adyntel.google.ads.transparency` | Paid, third party |
| TikTok | `apify.tiktok-ads.library.search` | Paid, third party. A keyword needs `query_type: "0"`, otherwise it is read as an advertiser name; `region=US` is refused |

With the Apify tools, set both the number of results (`resultsLimit` for Meta, `limit` for TikTok) and `maxTotalChargeUsd`: you pay per result, and without a limit a run takes everything.

## Search well

- Find the exact advertiser first: the legal name, the brand and the Page can differ. Use the website's link to the social account.
- Choose the country where the user sells, then widen. In the TikTok library, also widen the dates.
- Search keywords in the language of the ads: Meta does not translate them.
- Search the customer's problem as well as the product. It shows competitors nobody had named.
- Sort by age. Note the first day shown, the number of versions, the formats.

## Read with care

| You see | It suggests | It does not prove |
|---|---|---|
| Same ad for months | They still find it useful | That it is profitable |
| Many versions of one idea | They are testing or scaling it | Which version wins |
| A new series of ads | A launch, a season, or fatigue | A change of strategy |
| High reach | Spend behind it | That people acted |
| Nothing | No ad in that country and period, or wrong name | That they never advertise |

Give in the report: library, country, dates searched, advertiser name used, day of the search.
