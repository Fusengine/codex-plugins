---
name: forms
description: Reducing the effort of a form or a checkout - which fields to keep, errors, accounts, payment, consent boxes, the order button and the withdrawal function in the EU, and what happens after sending
when-to-use: People start a form or an order and give up
---

# Forms and Checkout

Verified: 2026-12-12 | Refresh: 90d | Sources: https://web.dev/articles/payment-and-address-form-best-practices, https://design-system.service.gov.uk/patterns/validation/, https://design-system.service.gov.uk/components/text-input/, https://design-system.service.gov.uk/components/error-message/, https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02011L0083-20260927

## Each field must earn its place

For every field: who uses it, when, and what happens without it? No precise answer: remove it.

| Purpose | Usually enough |
|---|---|
| Newsletter | E-mail |
| Being called back | Phone, best time, subject |
| Quote | E-mail or phone, the need in one free field, two questions that change the price |
| Order | What is needed to deliver and charge |

Fewer fields may bring more contacts of lesser quality: count the customers obtained, not the forms. If quality matters, keep one question that only a really interested person answers.

## Effort

- A visible label above each field. Not only inside it: it disappears when typing begins.
- The right keyboard and automatic filling on phones: the framework expert sets `type`, `inputmode`, `autocomplete`.
- One field for the name, a flexible address, phone numbers accepted with or without spaces.
- Optional fields: removed, or marked as optional.
- Buying without creating an account by default; the account is offered afterwards.
- Long form: short steps, with progress shown, and easy questions first.
- At checkout: the total, delivery included, from the first step; nothing that leads elsewhere.

## Errors

Keep what was typed. Say what happened and how to correct it, next to the field and in a summary at the top: "Enter a phone number with 10 digits", not "Invalid field". Do not mark an error while the person is still typing.

The two sources differ on when to check: Google's guide asks for checks during entry, the British government's advises waiting until the person goes on. Compromise: check when leaving a field only what is certainly wrong (an e-mail without @), the rest on sending.

## Reassure at the moment of acting

Next to the button, not at the bottom of the page: what happens next ("we answer before tomorrow evening, no obligation"), how to cancel, means of payment accepted. The button says the action: "Receive my quote", not "Send".

## In the European Union

When a consumer orders online (Directive 2011/83/EU):

- The button that makes them pay bears "order with obligation to pay" or words as clear, such as "Buy now" or "Pay" in the language of the site. Otherwise the customer is not bound (art. 8(2)). "Confirm" or "Continue" is not enough.
- No paid option ticked in advance: the customer can have it refunded (art. 22).
- Delivery restrictions and means of payment shown at the latest at the start of the order (art. 8(3)).
- Where a right of withdrawal exists, a function "withdraw from contract here", easy to find during the whole period (art. 11a). Services for a fixed date, such as a class on a given Saturday, are among the exceptions.

Consent to receive offers: separate, unticked box ([privacy-consent.md](../../marketing-compliance/references/privacy-consent.md)). Which rule applies to this shop: to be confirmed by a professional.

## After sending

The confirmation page is part of the form: it says that it worked, what happens next and when. It is also where success is counted (`marketing-tracking`). Then someone answers: no page makes up for a contact left without an answer. Ask the user who answers, and how fast.

## Try it

On a phone, on a mobile connection, thumb only: with an error, with automatic filling, going back one step, with the keyboard open over the button. The real sending is done by the user, or by the agent if asked, marked as a test and reported.
