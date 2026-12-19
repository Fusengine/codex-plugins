---
name: consent-mode
description: What tags may do before, after and without consent, Google consent mode basic and advanced, its four signals, what modelling needs, and how to check all of it
when-to-use: The site has visitors from the EEA, the UK or Switzerland, a consent banner is added or changed, or figures dropped after a banner change
---

# Consent

Verified: 2026-12-12 | Refresh: 90d | Sources: https://support.google.com/google-ads/answer/10000067, https://developers.google.com/tag-platform/security/guides/consent, https://developers.google.com/tag-platform/security/guides/consent-debugging, https://support.google.com/google-ads/answer/10548233, https://www.google.com/about/company/user-consent-policy/, https://support.google.com/analytics/answer/14275483

This page covers the technique. Which consent the law asks for is in `marketing-compliance`.

## What has to be true

| Visitor | Advertising and analytics tags |
|---|---|
| Has not answered yet | Nothing that needs consent is stored or sent |
| Accepted | Tags run, on this page and the next |
| Refused | No advertising cookie, no advertising event, by browser or by server |
| Changes their mind | A visible link reopens the choice, and tags follow it |

Google's policy asks advertisers with visitors from the EEA, the UK and Switzerland to obtain valid consent for cookies and for ad personalisation, to keep a record of it, and to explain how to withdraw it. Google may limit an account that does not.

## Consent mode, for Google tags

It is the messenger between the banner and Google's tags. It is not a banner. Four signals:

| Signal | Allows |
|---|---|
| `ad_storage` | Advertising cookies |
| `ad_user_data` | Sending user data to Google for advertising |
| `ad_personalization` | Personalised ads and remarketing |
| `analytics_storage` | Analytics cookies |

The site sets a default on every page before any tag sends data, then an update as soon as the visitor answers, on the same page. Set the default explicitly: without one, Google treats the visitor as consenting, apart from regional differences.

| | Basic | Advanced |
|---|---|---|
| Before the answer | Google tags are blocked | Tags load with the signals on denied |
| After a refusal | Nothing is sent | Cookieless signals are sent |
| Estimated conversions | From a general model | From a model of this advertiser |

Basic is the prudent choice when nobody has validated the advanced mode: some data still leaves after a refusal, and whether that is acceptable is a legal question for the business. Take the option already chosen by the site, or propose basic and say what it costs in measurement.

Modelled conversions need volume: 700 ad clicks over 7 days, per country and domain. Below that, refused visits are simply missing. For most small businesses: expect the platforms to show fewer sales than the ledger, and say so rather than hunting a fault.

## Other platforms

Consent mode speaks to Google. For Meta, TikTok and LinkedIn tags, the banner or Tag Manager has to hold the tag back until advertising is accepted, and the server event must read the same stored choice. Do not assume a banner covers them: test it.

## Choosing a banner

A consent platform certified by Google already connects to consent mode, if the option is turned on. A home-made banner needs the default and update calls written by the framework expert. One banner only: two contradict each other.

## Check

Repeat for each region whose rules differ.

1. Private window, nothing clicked: no advertising or analytics cookie, no request to the platforms that needs consent.
2. Tag Assistant (https://tagassistant.google.com): the earliest "Consent" event shows the four defaults, the latest one the update.
3. Accept: the four signals change on the same page, and the test event arrives ([verification.md](verification.md)).
4. New private window, refuse: no advertising event in any platform, server included.
5. Reload and go to a second page: the choice is kept.
6. In Analytics, Admin, Consent settings: the signals are received. Google says this view can take 48 to 72 hours.

You can do 1 and 5 with a browser session. Report what you saw, with a capture, not "the banner is compliant".

## When figures fall after a banner change

The ledger did not move: sales are no longer counted, not lost. Note the date in the plan, do not compare the periods before and after, and raise no alarm on the campaigns.
