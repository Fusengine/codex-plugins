---
name: privacy-consent
description: When personal data may be used for marketing - consent, existing customers, objection, audience uploads, forms, minors, sensitive data - and who may receive a marketing e-mail in the EU, France, the United Kingdom, Switzerland and the United States
when-to-use: Before an e-mail, an audience upload, a form, a contest, or any use of a customer list
---

# Personal Data and Consent

Verified: 2026-12-12 | Refresh: 90d | Sources: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng (consolidated version unchanged since 2016-05-04), https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02002L0058-20091219, https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique-sms-mms-et-automate-dappel, https://www.cnil.fr/fr/les-bases-legales/consentement, https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-direct-marketing-using-electronic-mail/how-do-we-comply-with-the-pecr-electronic-mail-marketing-rules, https://www.edoeb.admin.ch/fr/publicite-et-marketing, https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business

Cookies, pixels and consent banners are in `marketing-tracking`.

## Who may receive a marketing e-mail

The country of the recipient decides. Text messages follow the same logic in the European sources below.

| Country | Private person | Existing customer | Professional address |
|---|---|---|---|
| EU, Directive 2002/58/EC, art. 13 | Consent first | Own similar products, if the address was obtained during a sale and the person could refuse then and in each message | Left to each country |
| France (CNIL) | Consent first, by an unticked box; accepting general terms is not enough | Same exception. Creating an account without buying does not count | Inform, and allow refusal |
| United Kingdom (ICO, PECR) | Consent first | "Soft opt-in": details obtained by you, during a sale or its negotiation (a quote or a free trial counts), similar products, refusal offered each time | No consent needed for a company ("corporate subscriber"); still an identity and a way to refuse |
| Switzerland (law against unfair competition, art. 3(1)(o)) | Consent first for mass advertising | Own similar products after a sale, refusal offered | The text speaks of customers, without an exception for companies |
| United States (CAN-SPAM) | No prior consent required by this law, but refusal honoured within 10 business days, postal address, true subject line, message recognisable as an ad | Same | Same, no exception |

A bought list is never covered by the customer exception: the ICO says so outright, and mailbox providers punish it (`marketing-email-lifecycle`).

## A consent that counts

Freely given, specific, informed, unambiguous (GDPR, art. 4 and 7):

- a box that is not ticked in advance, separate from the general terms;
- it names who will write, by what channel, about what, and how often if known;
- not a condition for buying or for receiving the thing promised, unless the thing promised is the newsletter itself;
- withdrawing is as easy as giving;
- proof kept: text shown, date, form, address.

```text
[ ] I would like to receive news and offers from <business> by e-mail, about twice a month.
    You can unsubscribe in each message. How we use your data: <link>
```

## Objection

In the EU, a person can refuse direct marketing at any time, and the data is then no longer used for it, profiling included (GDPR, art. 21). Keep the address in an exclusion list so that it does not come back with the next import, and remove it from ad audiences too.

## Sending a customer list to a platform

Custom audiences, matched audiences, customer match: names or e-mails leave for another company, even when hashed.

Before doing it, all of these must be true:

1. The user asks for it and names the list, the platform and the purpose.
2. The people were told that their data is used for advertising with this kind of partner, and agreed where consent is needed. Being a customer is not enough by itself.
3. Refusals and unsubscribes are removed first.
4. No minor and no sensitive data, including what can be deduced: "customers of the diabetes range" is health data.
5. The platform's own terms for customer lists are accepted by the business.

Point 2 unclear: blocked, and the question goes to the person in charge of data protection. The agent never uploads a list found in a file without a request.

## Sensitive data and minors

- Health, beliefs, politics, origin, sexual life, trade union, biometric data: no collection and no targeting for marketing. GDPR, art. 9, bans their use outside narrow exceptions, and LinkedIn forbids targeting based on them.
- Children: where consent is the basis, an online service may rely on the child's own only from 16 in the EU; a country may go down to 13 (GDPR, art. 8). Below, the parents'. Do not build audiences or forms for minors without a professional's opinion.

## Forms and contests

Ask only for what will be used. Say on the form who collects, why, for how long, and how to be removed. Entry to a contest is not a consent to advertising: separate box. The contest itself (rules, prize, age, platform conditions) goes to a professional.

## In the agent's files

No customer list in `marketing/`, apart from exports the user puts in `marketing/imports/`. Reports contain counts, not people. A person who writes to ask for their data, or for its deletion, gets an answer from the business, not from the agent: pass it on the same day; the CNIL gives one month at most.
