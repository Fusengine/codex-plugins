---
name: marketing-tracking
description: Use before spending on any paid campaign, and whenever results look wrong, missing or counted twice - "are my sales tracked?", "Meta says 40 sales and I had 25", pixel or tag setup, Conversions API or Events API, GA4 events, consent banner and consent mode, deduplication, UTM links, test events, Tag Manager. Produces a tracking plan, proves it with a test event read back, and hands the code to the framework expert. Not for interpreting which channel deserves the credit (marketing-measurement), legal rules on consent (marketing-compliance), Search Console or AI-search traffic ($seo:seo) or writing the site's code (framework experts).
---

<objective>
Answers one question before money is spent: when someone buys, books or asks for a
quote, is it counted once, at the right value, and only with the consent the visitor
gave? Proof is a test that was sent and then seen in the tool that counts, not a tag
that fires.
</objective>

# Marketing Tracking

## Agent Workflow

1. Read `marketing/context.md`: goal, "Counted in", countries. Read `marketing/accounts.md` for what is connected, and `marketing/tracking/plan.md` if it exists.
2. Name the **ledger**: the place where the result is true whatever the tags say (shop orders, booking tool, till, CRM, inbox). Everything else is compared with it. No ledger: start one, even a spreadsheet with date, amount, source.
3. Follow "Steps". For a report of wrong figures, go straight to "Compare with the ledger" in [verification.md](references/verification.md).

## What you can read and change

| Tool | Read | Change |
|---|---|---|
| Google Analytics through Treg (`google-analytics.report`, `.realtime`, `.metadata`) | Yes, read-only connection | No: the user, in Analytics |
| Tag Manager through Treg (`google-tag-manager.tags`, `.live-version`) | Yes; Treg marks these as not yet verified by a run | `google-tag-manager.version-publish` changes the live site: only when the user asks for that publication |
| Google Ads (`google-ads.query`, or Google's server) | Conversion actions and their settings | No: the user, in Google Ads |
| Meta, TikTok, LinkedIn event tools | With the user's screenshots or exports, unless a connected server offers a read | No |
| The site's repository | Yes | Through the framework expert, never by you |

Opening a page of the site to look at its tags is a read. Submitting a form or an order is a real action on the business: use test mode, or ask for it in the request. Rules for any write: [acting-on-request.md](../marketing-connect/references/acting-on-request.md).

## Steps

1. **One result.** The action closest to the money that can be counted: paid order, confirmed booking, qualified request. Everything before it (view, add to cart, click on the phone number) is for diagnosis and never counted as the result.
2. **Choose the route**, first line that fits:

| Situation | Route |
|---|---|
| Shop or booking platform with an official integration for the ad platform | That integration alone. Remove hand-made tags that count the same thing |
| Tag Manager already on the site | Add the tags there |
| Own site with a repository | Hand-over to the framework expert, with the plan |
| Booking or payment tool on another domain that accepts no tag | The click towards that tool, as an earlier step, never called a booking. Results are read in the ledger, with the question "how did you hear about us?" added to its form |
| Sale by phone, in a shop, after a quote | Question at the till or CRM field, then offline import ([pixels-server-events.md](references/pixels-server-events.md)) |

3. **Consent.** Decide what happens before, after and without consent, per country ([consent-mode.md](references/consent-mode.md)).
4. **Write the plan**: [tracking-plan.md](references/templates/tracking-plan.md) in `marketing/tracking/plan.md`. One line per event: name, moment, value, id, destinations.
5. **Links.** One naming rule for campaigns ([utm-taxonomy.md](references/utm-taxonomy.md)).
6. **Hand over the code** (below), or give the user the clicks to make.
7. **Test** every destination and write the proof in the plan ([verification.md](references/verification.md)).
8. **Compare with the ledger** after 7 days of real traffic, then once a month.

## Ready to spend?

| State | Decision |
|---|---|
| Test result seen once in each destination, right value, right consent | Yes |
| Counted in the ledger but not in the ad platform | Only a small test, optimised on an earlier event that is counted, and judged on the ledger |
| Counted twice | No. Cost per result looks half of what it is, and the platform learns from it |
| The tag fires on page load, on a button, or before payment is confirmed | No. It counts intentions |
| Tags load before consent in a country that requires it | No. Correct, then `marketing-compliance` |
| Nothing can be installed before the launch | Spend only if the user accepts to judge on the ledger alone, with a question "how did you hear about us?" |

This is advice to the user, not a lock. If they asked for a launch and tracking is missing, say it once with the risk in money, then do what was asked.

## What to repair first

1. The result is not counted at all.
2. It is counted twice, or counts something else.
3. Tags ignore the visitor's refusal.
4. The value or the currency is wrong.
5. Campaign names are lost in the links.
6. The server copy is missing. It improves a working setup; it does not repair a broken one.

## Hand-over to the framework expert

Give: the plan, the exact moment ("after the payment provider confirms, not when the page opens"), the id to reuse, the consent states, the official page of each platform, and what you need back: the branch, where the event is sent from, how to run it in test mode. Identifiers of pixels and properties go in the project's configuration; an access token for server events is a secret, kept by the project in its environment, never in the plan or the chat.

Then test it yourself: "done" from the code side is not proof.

## What to tell the owner

Five lines: what is counted today and where; what is wrong, in sales and not in tags ("three orders out of ten are counted twice"); what will be repaired, by whom; what will stay unknown, because visitors may refuse; whether you would start spending now.

## Reference Guide

| Topic | Reference | When to consult |
|---|---|---|
| **Pixels and server events** | [pixels-server-events.md](references/pixels-server-events.md) | Choosing browser, server or both; deduplication; offline results |
| **Consent** | [consent-mode.md](references/consent-mode.md) | Visitors from the EEA, the UK or Switzerland; Google tags |
| **GA4** | [ga4-events.md](references/ga4-events.md) | Event names, key events, purchases |
| **Links** | [utm-taxonomy.md](references/utm-taxonomy.md) | Before publishing any link to a campaign |
| **Proof** | [verification.md](references/verification.md) | Test events, comparison with the ledger, common faults |

| Template | Goes to |
|---|---|
| [tracking-plan.md](references/templates/tracking-plan.md) | `marketing/tracking/plan.md` |
| [utm-sheet.md](references/templates/utm-sheet.md) | `marketing/tracking/utm.md` |
