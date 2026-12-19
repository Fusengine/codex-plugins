---
name: message-match
description: Making the page continue the ad - same promise, first screen, one page per intention, speed on a phone, and what Google and LinkedIn require of a page that receives ads
when-to-use: Visitors leave quickly, an ad is rejected because of its page, or a campaign has no page of its own
---

# The Page Continues the Ad

Verified: 2026-12-12 | Refresh: 90d | Sources: https://support.google.com/adspolicy/answer/6368661, https://support.google.com/adspolicy/answer/6020955, https://support.google.com/google-ads/answer/6167118, https://www.linkedin.com/legal/ads-policy, https://ads.tiktok.com/resources/help/article/tiktok-ads-policy-misleading-and-false-content, https://web.dev/articles/vitals

## Same promise

Put the ad and the first screen side by side:

| | Ad | Page, first screen |
|---|---|---|
| Main words | "Pottery class for two" | Same words in the title |
| Image | Two people at the wheel | Same scene, or same people |
| Price, date, offer | "90 EUR, next Saturdays" | Identical, visible without looking for it |
| Action | "Choose your date" | The dates |

Every difference is a moment of doubt. TikTok and Google also refuse ads whose page says something else.

Two different intentions need two pages, or two entrances to the page: someone looking for a gift and someone looking for a weekly course do not ask the same questions. Do not send an ad to the home page, unless the business sells a single thing.

## First screen

On a phone, before scrolling:

1. What it is, for whom, in a sentence a customer would say.
2. The detail that makes it believable or different: price, place, duration, a short review.
3. One action, whose text says what follows.
4. An image that shows the thing in use.

Menu, sharing buttons and carousels compete with the action: on a page made for an ad, remove them, but keep the logo, the legal notices and a way to find the rest of the site.

## Speed

Good experience according to Google, for three visits out of four, on phone and desktop separately: main content displayed within 2.5 s, answer to a tap within 200 ms, page that moves less than 0.1. Measure on https://pagespeed.web.dev: "field" figures are real visitors, "lab" figures are a simulation.

Usual culprits on small sites: photos several megabytes heavy, a video that starts by itself, chat and tracking tools piled up, a font loaded late. The repair goes to the framework expert.

The consent banner counts in the experience: it must be possible to refuse as simply as to accept, and it should not hide the only useful sentence.

## What platforms require of the page

| Platform | Refused |
|---|---|
| Google | Page that does not work or that its robot cannot open; domain different from the one displayed; page not accessible in the country aimed at; difficult navigation; link that starts a download or opens an e-mail; page that only sends elsewhere; promotion impossible to find |
| LinkedIn | Domain different from the one displayed, pop-up on arrival, back button blocked; price or discount not easy to find from the link |
| TikTok | Product, price or conditions different from the ad |

Google also gives, per keyword, an opinion on the "landing page experience" compared with other advertisers. It is a diagnosis: a "below average" tells you where to look, not a goal in itself.

## Check

- [ ] Every ad and every post opens the right page, the link tried on a phone
- [ ] Same words, price, dates in the ad, on the page, at checkout
- [ ] The first screen answers: what, for whom, how much or how, what next
- [ ] Readable with the images off, and at arm's length
- [ ] The link keeps the campaign name until the end (`marketing-tracking`)
