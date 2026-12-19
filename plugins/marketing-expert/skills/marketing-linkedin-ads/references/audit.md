---
name: audit
description: Auditing LinkedIn ads from exports - the files to ask for and how to make them, what they do not contain, reading order, problem or noise, what to change first
when-to-use: The user asks for an audit or why it is so expensive, or before advising on an account that already spends
---

# LinkedIn Audit

Verified: 2026-12-12 | Refresh: 90d | Sources: https://www.linkedin.com/help/lms/answer/a441785, https://www.linkedin.com/help/lms/answer/a452049, https://www.linkedin.com/help/lms/answer/a421283, https://www.linkedin.com/help/lms/answer/a489395, https://www.linkedin.com/help/lms/answer/a420207, https://www.linkedin.com/help/lms/answer/a426359

## Files to ask for

Send this to the user as it is. Anyone with access to the ad account can do it.

```text
In Campaign Manager: Advertise, choose the last 90 days at the top right, then Export.
Make one file for each line, and put them in marketing/imports/:
1. Ad set performance, column view "All columns", time breakdown Monthly
2. Ad performance, all columns, time breakdown All
3. Professional demographics
4. Conversion performance (from the Campaigns tab, with the campaigns ticked)
5. Audience network ad set performance, if the Audience Network is on
Then one capture of the settings of each active ad set (audience, budget, bid, dates),
and one of Measure > Conversion tracking.
And, from your own files: how many of these leads were real prospects, how many signed.
```

What the files lack: **key results, cost per result and bid are not exported**. Calculate cost per lead or conversion from spend, and take the bid from the captures. A leads file contains personal data: ask for the counts, not the file.

Check each file first: dates, currency, level, title lines above the table if any, totals not counted as an ad set. An old file says "campaign" for what is now an ad set.

## Read in this order

1. **Does it count?** Status of each conversion: active means a signal in the last three days. Conversions attached to the ad sets? Compare forms and conversions with the CRM.
2. **How does it count?** LinkedIn credits by default everything bought within 90 days of a click **or a simple display**. Separate conversions after a click from those after a view; the second line alone is weak evidence ([attribution.md](../../marketing-measurement/references/attribution.md)).
3. **What runs?** Ad sets that nobody remembers, no end date, budget spent outside the target country.
4. **Who sees it?** Demographics: share of displays and clicks by job function, seniority, company size. This is the most useful file: it shows how much of the money goes to people who will never buy.
5. **Where?** LinkedIn against the Audience Network.
6. **Which ads?** Same audience, same period: click rate, cost per lead, number of leads.
7. **What happened to the leads?** Cost per qualified lead.

Compare the account with its own months and with the allowed cost. Leave "good" click rates read somewhere out of the report.

## Problem or noise

LinkedIn accounts have few results, so most differences between ads mean nothing. 6 leads against 11 at the same spend is chance (one time in three). Use the commands of [test-statistics.md](../../marketing-measurement/references/test-statistics.md), and group ads by message to get readable numbers.

No lead after spending three times the allowed cost per lead is a real problem: a campaign at the right cost would do that less than once in twenty.

## What to change first

| # | Finding | Change |
|---|---|---|
| 1 | Money leaving for nothing: forgotten ad set, ended offer, broken form | Pause it, or correct it |
| 2 | Leads are not called back | Pause until someone can; nothing else matters before |
| 3 | Results not counted, or only after views | `marketing-tracking`; attach conversions; judge on the CRM |
| 4 | Displays go to the wrong people | Exclusions, seniority, audience expansion off, Audience Network off |
| 5 | Many ad sets, a few leads each | Merge into one or two |
| 6 | Right people, few clicks | New angle: `marketing-creative` |
| 7 | Clicks, few leads | Form too long, or an offer not worth a name |
| 8 | Leads, few qualified | [lead-gen.md](lead-gen.md), "The leads are bad" |
| 9 | All sound, cost above what is allowed | The offer or LinkedIn itself does not fit: say it, with the calculation |

Give at most three changes, each as a list of clicks, and the date to send the next export. Write the result in [audit-report.md](templates/audit-report.md).
