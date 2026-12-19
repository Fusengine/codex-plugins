---
name: utm-taxonomy
description: One naming rule for campaign links, the values to use per channel so that Analytics files them correctly, the parameters each ad platform fills by itself, and the mistakes that split a campaign in two
when-to-use: Before publishing any link that belongs to a campaign, or when a source shows as direct, other or not set
---

# Campaign Links

Verified: 2026-12-12 | Refresh: 90d | Sources: https://support.google.com/analytics/answer/10917952, https://support.google.com/analytics/answer/9756891, https://support.google.com/google-ads/answer/3095550, https://www.facebook.com/business/help/2360940870872492, https://ads.tiktok.com/resources/help/article/track-offsite-web-events-with-utm-parameters, https://www.linkedin.com/help/lms/answer/a5968064

## The rule

Lower case, no accent, no space, words joined by `-`. `utm_campaign` is the folder name of the campaign: `2026-12-gift-vouchers`. Values are case sensitive: `Facebook` and `facebook` are two sources.

| Parameter | Answers | Required |
|---|---|---|
| `utm_source` | Which site or tool sent the visitor | Yes |
| `utm_medium` | Which kind of channel | Yes |
| `utm_campaign` | Which campaign | Yes |
| `utm_content` | Which ad, button or version | When there are several |
| `utm_id` | The platform's campaign id | Ads |
| `utm_term` | Ad group, ad set or keyword | If useful |

## Values per channel

Analytics sorts visits by rules: a paid channel is recognised when the medium contains `cp`, is `ppc` or `retargeting`, or starts with `paid`.

| Channel | Source | Medium |
|---|---|---|
| Meta ads | `facebook` | `paid_social` |
| TikTok ads | `tiktok` | `paid_social` |
| LinkedIn ads | `linkedin` | `paid_social` |
| Google Ads | none: auto-tagging (`gclid`) does it, and Analytics gives it priority | |
| Ordinary post, link in profile | `instagram`, `tiktok`, `linkedin`... | `social` |
| Newsletter, flow | `newsletter`, `welcome-flow` | `email` |
| Creator, partner | the creator's handle | `affiliate` if paid per sale, otherwise `paid_social` for a paid post |
| Flyer, QR code, shop window | `flyer`, `shop-window` | `offline` |

The list of sources Analytics knows as social is Google's: after the first visits, check the channel shown. `offline` falls into "Unassigned", which is acceptable as long as everyone knows it.

## Filled by the platform

Write source and medium yourself and let the platform fill the rest. Each has its own syntax; another platform's marker arrives in Analytics as plain text.

| Platform | Where | Example |
|---|---|---|
| Meta | Ad, URL parameters | `utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_id={{campaign.id}}&utm_content={{ad.name}}` |
| TikTok | Ad, destination address | `utm_source=tiktok&utm_medium=paid_social&utm_campaign=__CAMPAIGN_NAME__&utm_id=__CAMPAIGN_ID__&utm_content=__CID_NAME__` |
| LinkedIn | Account or campaign level for automatic values | `utm_source=linkedin&utm_medium=paid_social&utm_campaign={{CAMPAIGN_NAME}}&utm_id={{CAMPAIGN_ID}}&utm_content={{AD_NAME}}` |

- The campaign in the platform must therefore carry the folder name exactly.
- Meta keeps the name the campaign had when first published. Renaming it later changes nothing in the links, and editing the parameters of a live ad can restart its learning phase: set them before launch.
- On Meta, `{{site_source_name}}` tells Facebook from Instagram. Put it in a parameter of its own; as `utm_source` it creates sources such as `fb` and `ig` beside `facebook`.
- TikTok can add source and medium by itself. Use that, or write them: not both.
- LinkedIn renamed its levels in October 2025: the former campaign is now an ad set. Old links keep their key but their value changed meaning.

## Never

- On links inside the site: the visitor's real source is overwritten.
- A name, an e-mail or a customer number in a parameter.
- Two question marks in one address: after an existing `?`, continue with `&`.
- A shortened link or a redirect that drops the parameters: open the final address and look.

## Check before publishing

Click the link as a visitor would. The page opens, the address still shows the parameters at the end, and the visit appears in Analytics with the right source, medium and campaign. Then write the link in [utm-sheet.md](templates/utm-sheet.md).
