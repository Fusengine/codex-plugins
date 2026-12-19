---
name: audiences
description: Firm limits and suggestions with Advantage+ audience, customer lists, lookalikes after the v27.0 change, special ad categories and the EU advertiser and payer fields
when-to-use: Choosing who sees the ads, uploading a list, or when Meta refuses an ad set for a targeting reason
---

# Audiences

Verified: 2026-12-12 | Refresh: 30d | Sources: https://developers.facebook.com/documentation/ads-commerce/marketing-api/audiences/reference/targeting-expansion/advantage-audience, https://www.facebook.com/business/help/273363992030035, https://developers.facebook.com/documentation/ads-commerce/marketing-api/marketing-api-changelog/version27.0, https://developers.facebook.com/documentation/ads-commerce/marketing-api/marketing-api-changelog/version26.0, https://developers.facebook.com/documentation/ads-commerce/marketing-api/audiences/guides/lookalike-audiences, https://www.facebook.com/business/help/170456843145568, https://developers.facebook.com/documentation/ads-commerce/marketing-api/audiences/special-ad-category, https://www.facebook.com/business/help/605021638170961

## Limit or suggestion

With Advantage+ audience on, what you enter falls in two groups:

| Firm limit, never crossed | Suggestion, Meta may go beyond |
|---|---|
| Place, minimum age (18 to 25 only), language, excluded custom audiences | Age range, interests, custom audiences included, lookalikes |

- It is on by default for a new ad set whose targeting is left open. With targeting that is neither open nor relaxed, the API asks for an explicit choice: `advantage_audience` set to 1 or 0.
- Put legal and practical limits in the firm group. A product reserved for people over 25, or a delivery area, must never be a suggestion.
- Meta does not recommend it for retargeting. For that: option off, the custom audience included, buyers excluded.

## Which audience first

| Situation | Start with |
|---|---|
| Sales or leads, country-wide | Advantage+ audience, countries, exclusion of recent buyers if repeat purchase makes no sense |
| Local business | Firm place around the delivery or travel area, everything else open |
| Very specialised product | Advantage+ audience with interests as suggestions, and an ad that names the customer in its first words |
| Enough visitors or a customer list | One separate retargeting ad set, small budget, judged apart |

The ad itself selects people: a precise first sentence does more than a list of interests.

Retargeting looks cheap because it reaches people who were going to buy. Never compare its cost per sale with the cost of finding new customers, and never move the whole budget to it for that reason.

## Customer lists

- The user must have a legal basis for using the list; Meta makes the advertiser responsible for it. Check with `marketing-compliance` before uploading.
- The list is hashed before matching, and Meta's server expects it already hashed (`ads_update_custom_audience_users`). Uploading customer data is a write: only on request, never as a helpful extra.
- No health, financial or other sensitive information, neither in the list nor in its name.
- A list not updated for more than 30 days is shown as outdated. For exclusions, an old list lets recent buyers through.
- "Only exclusions" cannot be changed later, and such a list cannot feed a lookalike.

## Lookalikes

- The source needs at least 100 people.
- Since v27.0 a lookalike no longer takes a country: it delivers where the ad set's location says. Existing ones go on working. Check the location of each ad set that uses one.
- With Advantage+ audience, a lookalike is only a suggestion. Building five sizes of it brings little.

## Required declarations

| Case | What to set |
|---|---|
| Housing, employment, financial products, towards the United States, Canada or Europe | Special ad category on the campaign. Age generally stays 18 to 65+ (credit ads in Europe may choose a range), no gender choice, fewer interests |
| Social issues, elections, politics | Same field, plus an authorisation. Not allowed in the EU since 2025-10-06 |
| None of these | The field is still required: `NONE` |
| Any ad set reaching the EU or associated territories, worldwide included | Advertiser and payer names (`dsa_beneficiary`, `dsa_payor`). Without them the ad is not published |

A job offer, a loan or a flat to rent is a special category even for a very small business. Since v26.0, these campaigns must also state `advantage_audience` explicitly when their targeting is constrained.

## Device setting added in v27.0

In a Sales campaign that does not send to an app, a new ad set limited to certain phones or systems now also reaches other mobile devices by default. To keep the limit (an accessory made for one phone, for example), set `targeting_automation.individual_setting.device` to 0.
