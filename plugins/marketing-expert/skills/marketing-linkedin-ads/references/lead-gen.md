---
name: lead-gen
description: LinkedIn lead forms or a page of the site, fields that filter without discouraging, follow-up, sending quality back to LinkedIn, and what to do when leads are many and useless
when-to-use: A campaign must bring contacts, a form is being written, or sales says the leads are bad
---

# Leads

Verified: 2026-12-12 | Refresh: 90d | Sources: https://www.linkedin.com/help/lms/answer/a423364, https://www.linkedin.com/help/lms/answer/a425337, https://www.linkedin.com/help/linkedin/answer/a421421, https://www.linkedin.com/help/lms/answer/a420737, https://www.linkedin.com/help/lms/answer/a425750, https://www.linkedin.com/help/lms/answer/a422440, https://www.linkedin.com/business/marketing/blog/lead-generation/how-to-use-linkedin-lead-gen-forms

## Form or page

| | LinkedIn's form | A page of the site |
|---|---|---|
| Effort for the person | Two taps, fields already filled | A page to load and read |
| Contacts | More, colder | Fewer, warmer |
| E-mail received | The one of the profile, which can be a personal one | The one they type |
| Needs | Someone who calls back | A page that convinces, and a working tag |

Start with the form if sales can call quickly, with the page if it already converts well.

## Write the form

| Part | Limit | Advice |
|---|---|---|
| Fields | 12 in all, first name, last name and e-mail chosen by default | Three to five |
| Own questions | 3, counted in the 12, 100 characters each | One that filters: "When do you plan to change supplier?", with choices |
| Privacy policy | Address required; text up to 2,000 characters | The page must mention this use |
| Consent boxes | 5 at most, 500 characters each, optional | One for each further use, such as a newsletter: `marketing-compliance` |
| Hidden fields | 20 | Campaign and ad name, for the CRM |
| Confirmation | Message and link | The promised document must be there: LinkedIn sends nothing itself |

Say in the form what happens next: "Claire calls you within one working day". It reduces forms left out of curiosity.

## Test before launch

In Content & Assets, Lead generation forms, send a test lead; or submit the preview of the ad, which adds the ad and ad set ids. Download the report: the "Test Lead" column says TRUE. Then check that it reached the CRM or the mailbox of the person who calls. A new test replaces the former one.

Downloading leads needs a role on the page as well as on the ad account: check it before launch, not the day leads arrive. LinkedIn keeps profile data for one year at most (an older LinkedIn article says 90 days): export every week, or connect the CRM.

## Follow up

1. Call or write within one working day, with the subject of the ad in the first sentence.
2. Write for each lead: reached, right person, real need, meeting, signed, lost and why. A spreadsheet is enough.
3. Send back to LinkedIn the ones that qualified, by CSV or Conversions API ([pixels-server-events.md](../../marketing-tracking/references/pixels-server-events.md)). With the API, ad sets can optimise for qualified leads rather than forms.

Lead files hold names and e-mails: they stay in the CRM or `marketing/imports/`, never in a report, a prompt to another service or a capture.

## Count

| Figure | Formula | Invented example |
|---|---|---|
| Cost per form | Spend / forms | 900 / 18 = 50 EUR |
| Cost per qualified lead | Spend / leads sales accepted | 900 / 6 = 150 EUR |
| Allowed cost per qualified lead | Allowed cost per client x share of qualified leads that sign | 1,200 x 25% = 300 EUR |
| Allowed cost per form | The line above x share of forms that qualify | 300 x 6 / 18 = 100 EUR |

The cheapest form is often the worst lead. Decide on the second line against the third. The shares are guesses until a first campaign has run: mark them as assumed, and use the fourth line to say how many forms a budget can buy.

## "The leads are bad"

| What sales says | Look at | Change |
|---|---|---|
| Wrong jobs, students, competitors | Demographics export; audience expansion | Exclusions, seniority, expansion off |
| Right person, no need | The promise: did they only want the document? | A filtering question; an offer closer to the purchase |
| They do not remember asking | Delay before the call | Call the same day; say it in the confirmation |
| Cannot be reached | Personal e-mail, no phone | Ask for the work e-mail or a phone number, and accept fewer forms |
| Nobody called them | Dates in the follow-up file | Pause the spending until someone can |
