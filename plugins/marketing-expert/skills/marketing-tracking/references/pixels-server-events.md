---
name: pixels-server-events
description: Browser pixel, server events or both, how each platform removes duplicates, time limits for late events, and how to send back sales made offline
when-to-use: Choosing how to send results to Meta, TikTok, LinkedIn or Google Ads, or when a platform counts too many or too few
---

# Pixels and Server Events

Verified: 2026-12-12 | Refresh: 30d | Sources: https://developers.facebook.com/documentation/ads-commerce/conversions-api/deduplicate-pixel-and-server-events, https://developers.facebook.com/documentation/ads-commerce/conversions-api/using-the-api, https://developers.facebook.com/documentation/ads-commerce/conversions-api/best-practices, https://business-api.tiktok.com/portal/docs/event-deduplication/v1.3, https://learn.microsoft.com/en-us/linkedin/marketing/conversions/deduplication?view=li-lms-2026-11, https://support.google.com/google-ads/answer/6386790, https://support.google.com/google-ads/answer/15713840, https://support.google.com/google-ads/answer/2998031

## Browser, server or both

| | Browser tag | Server event |
|---|---|---|
| Sees | The visit, the click id, the cookie | What the business knows: payment confirmed, quote signed |
| Misses | Blocked scripts, closed tabs, refused consent | The visit, unless the id was saved with the order |
| Needs | A tag on the page | Code, an access token, an id shared with the browser |

Meta, TikTok and LinkedIn all recommend sending the same event by both routes. For a small business, start with the platform's own integration or the browser tag, prove it, then add the server copy. Both routes without a shared id means double counting.

A server event does not go round a refusal: the same consent applies to both routes.

## One event, one id

Create the id once, when the result is confirmed (the order number is enough if it names nobody), and send it by both routes.

| Platform | Same id, named | Also has to match | Window | Which copy is kept |
|---|---|---|---|---|
| Meta | `eventID` in the pixel, `event_id` on the server | Event name, same pixel | 48 hours | Generally the first received |
| TikTok | `event_id` on both | Event name, same pixel | 48 hours; within 5 minutes the data is merged | The first |
| LinkedIn | `event_id` in the tag, `eventId` on the server | Same account, one conversion rule per route | Not stated on the page | The browser tag; the server count goes down |
| Google Ads | `transaction_id` (called Order ID in imports) | Same conversion action | Not stated | The first recorded |

- The id is different for each order. A fixed or empty id makes the platform discard real sales.
- Google's id has a limit of 64 characters and must not identify a person.
- Without an id, Meta and TikTok try with cookies. Meta then only removes a server event that arrives after the browser one, and TikTok's cookie window is 5 minutes. Do not rely on it.
- Two browser tags for the same sale (the shop's integration plus one in Tag Manager) are the usual cause of doubles. An id repairs it only if both send the same one: remove one tag instead.

## When to send

On the confirmed result: payment accepted, form saved, booking written. Not on the click, and not on a "thank you" page that can be reloaded or opened without buying.

| Platform | Oldest event accepted |
|---|---|
| Meta, website | 7 days. One older event makes the whole request fail |
| Meta, physical shop | Send within 62 days |
| LinkedIn | 90 days |

Meta advises sending within the hour. Website events need `action_source`, `event_source_url` and the browser's user agent.

## Data about people

E-mail and phone are normalised and hashed (SHA-256) before being sent; a hash is still personal data. Send only what the privacy notice announces and the visitor accepted: `marketing-compliance`. LinkedIn asks not to put its tag on pages that collect sensitive data, such as consumer health or account pages. A tag on a page whose address contains a name or an e-mail leaks it: correct the address.

## Results that happen later or elsewhere

For a quote, a call or a shop sale, the path is: keep the click id with the contact, then send the result back.

| Platform | Keep with the contact | Send back |
|---|---|---|
| Google Ads | `gclid` from the landing address (auto-tagging on), or the e-mail typed in the form | Data Manager, "enhanced conversions for leads". Since 2026-06-15 these uploads go through the Data Manager API, no longer the Google Ads API |
| LinkedIn | `li_fat_id` from the landing address, or the e-mail | A CSV in Campaign Manager, or the Conversions API |
| Meta | The e-mail or phone, and the `fbc` and `fbp` cookie values | Conversions API, or the CRM integration |
| TikTok | `ttclid` from the landing address, or the e-mail | Events API |

By hand, once a week, is enough to start: a file with date, amount, id. Agree first on what "qualified" means, in one sentence, with the person who answers the phone.

## Which result the platform learns from

Each platform optimises on the event chosen in the campaign. Choose the real result when it happens often enough, otherwise the nearest earlier step, and write in the plan that the reported "results" are then not sales.

In Google Ads: **primary** actions fill the "Conversions" column and guide bidding, **secondary** ones are only observed. Two primary actions for the same sale (the Google Ads tag and an Analytics import) count it twice. Count "every" for sales and "one" for leads (https://support.google.com/google-ads/answer/11461796, https://support.google.com/google-ads/answer/3438531).
