---
name: list-consent
description: Building an e-mail list people agreed to join, checking an old one before using it, dividing it usefully, and cleaning it
when-to-use: Collecting addresses, receiving a list whose origin is unclear, choosing segments, or cleaning
---

# The List

Verified: 2026-12-12 | Refresh: 90d | Sources: https://support.google.com/mail/answer/81126, https://senders.yahooinc.com/best-practices/; who may be written to, by country: [privacy-consent.md](../../marketing-compliance/references/privacy-consent.md)

## Collect

- Say what people will receive and how often, next to the field. "Newsletter" says nothing; "each month, the dates of the classes before everyone else" does.
- Ask for the address only. First name if it will be used. The rest later.
- An unticked box, separate from the order and from the general terms.
- **Confirmation by e-mail** (they click a link to confirm): recommended by Gmail and Yahoo. It removes typing errors and false addresses, and gives a proof. It loses those who do not click: write that message with care.
- At the counter: a form that the customer fills, not an address taken from a receipt.
- Keep for each address: date, form, text shown, country.

## An old or unclear list

| Origin | Use |
|---|---|
| Ticked an explicit box, proof kept | Yes |
| Customers, products of the same kind, could refuse when ordering | Yes where the country allows it, with a way to refuse in each message |
| Business cards, contest, "they gave it to us one day" | No mass sending. One by one, in person, ask if they want to subscribe |
| Bought, exchanged, collected on websites | Never |
| Nobody written to for more than a year | Check the basis first; then a single sending to the most recent, small groups, "do you still want to hear from us?", and remove those who do not answer |

Asking for consent by e-mail from people who never agreed to be written to is itself a marketing e-mail.

Import the exclusion list **before** the addresses, every time the tool changes.

## Divide

A segment is useful only if it receives something different. Start with three, from what people did:

| Segment | Receives |
|---|---|
| Subscribed, never bought | What they need to decide |
| Bought once | How to enjoy it, then the next step |
| Bought several times | New things first, a word from a person |

Then, if the business calls for it: kind of product, place, language. No segment based on health, beliefs or any sensitive trait, even deduced from purchases.

## Clean, every three months

1. Addresses that do not exist: removed at once. Temporary failures: after several in a row.
2. Nobody who unsubscribed or complained comes back.
3. No click, reply or purchase for a long time (twice the usual time between purchases, six months at least): win-back series, then removed. Do not rely on opens.
4. Note the number before and after. A smaller list that reads is worth more: mailboxes watch how people react.

## In the files

No address in `marketing/`, apart from exports put in `marketing/imports/` by the user. Segments are described by their rule and their number, never by a list of people.
