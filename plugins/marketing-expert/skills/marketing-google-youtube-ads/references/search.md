---
name: search
description: Building and cleaning a Google Search campaign - choosing intentions, match types, negatives, reading search terms, AI Max and its switches, location, and a set-up sheet
when-to-use: Creating a Search campaign, paying for the wrong searches, or deciding whether to turn on AI Max
---

# Search Campaigns

Verified: 2026-12-12 | Refresh: 90d | Sources: https://support.google.com/google-ads/answer/7478529, https://support.google.com/google-ads/answer/2453972, https://support.google.com/google-ads/answer/2472708, https://support.google.com/google-ads/answer/15910187, https://support.google.com/google-ads/answer/1722038, https://support.google.com/google-ads/answer/1722047, https://support.google.com/google-ads/answer/13020501

## Choose the intentions

Write what people type at each stage, and buy from the bottom up.

| Intention | Invented example, pottery workshop | Buy |
|---|---|---|
| Ready to book, near here | "pottery class <town> saturday" | First |
| Compares | "best pottery workshop <town>" | Then |
| Looks for an idea | "original gift for couple" | Only with a page made for it |
| Wants to learn or do it alone | "how to make a bowl" | No: content, `seo-expert` |
| Our name | "<business> <town>" | Only if a competitor advertises on it, or the site is not first in the results. Then apart, with a few euros |

Volumes and prices: `google-ads.google.keywords.volume`. They are ranges for an account that spends little. An estimated cost per click divided by the page's conversion rate gives the likely cost per result: 1.20 / 4% = 30 EUR. Above the allowed cost, do not buy that term yet. If every term is above it, the page comes first (`marketing-landing-cro`): at 5%, the same click gives 24 EUR.

## Structure

One campaign per budget or per area, one ad group per intention, 5 to 15 keywords that the same ad can answer, one page that says the same thing. Splitting by match type or by device has no use any more.

## Match types

| Type | Written | Shows for | Use |
|---|---|---|---|
| Exact | `[pottery class <town>]` | Same meaning or intention | Start here with a small budget |
| Phrase | `"pottery class"` | Searches that include that meaning | Next |
| Broad | `pottery class` | Anything related, using the page and the other keywords too | Only with conversion bidding and a target, once results are counted. It is Google's default: check each keyword |

## Search terms: the weekly work

The report shows what people really typed. Sort by cost, for 30 days:

| Term | Do |
|---|---|
| Brought results | Add it as exact, and use its words in the ad |
| Right intention, few data | Leave |
| Wrong intention ("free", "jobs", "second hand", a product not sold) | Negative |
| A competitor's name | Decide knowingly; rules on trademarks in `marketing-compliance` |
| Our own name in another campaign | Negative there |

Negatives do not behave like keywords: they do not cover plurals or synonyms, so add each form. Broad negative: blocks if all the words are present, in any order. Phrase: the words in that order. Exact: that search only. A list at account level covers Search, Shopping and Performance Max. Before adding one, check that it blocks no term that sells.

Not all terms are shown; the cost of the missing ones is the difference with the campaign's total. Mention it in an audit.

## AI Max

A setting of the Search campaign, not a campaign type. Turning it on turns on:

| Part | Effect | Can be turned off |
|---|---|---|
| Search term matching | Broad matching and matching without keywords | Per ad group |
| Text customization | Google writes texts from the page and the ads | Yes |
| Final URL expansion | Google chooses another page of the site; pinned texts are then ignored | Yes |

Turn it on when: results are counted, the campaign is not limited by budget (Google says it is not effective then), the site has no page you would be ashamed to advertise, and somebody reads the terms every week. Start with the third part off, exclude pages (careers, terms, old offers), set brand exclusions and text guidelines, and compare with Google's AI Max experiment, which divides the traffic in two.

In reports, the match type "AI Max" shows what it added. Judge that line alone. Texts written by Google are still the business's claims: read them.

## Location and language

The default, "presence or interest", also shows ads to people elsewhere who are interested in the place. Good for a hotel, bad for a plumber: choose "Presence". Add exclusions for areas not served. Look at the real places of the clicks in the audit.

## Set-up sheet for the user

```text
Campaign     Search, objective, name = campaign folder
Networks     Search partners: no. Display Network: no (first weeks)
Location     ... option: Presence        Language: ...
Budget       campaign total ..., from ... to ...  |  or daily ..., not shared
Bidding      ...
AI Max       off | on: matching ..., texts ..., final URL ...
Ad group 1   keywords with their brackets; page; ad texts (marketing-creative)
Negatives    list ...
Assets       6 sitelinks, callouts, call or location if useful
Conversion   primary: ...
Save as paused, then tell me: I read it before you enable it
```
