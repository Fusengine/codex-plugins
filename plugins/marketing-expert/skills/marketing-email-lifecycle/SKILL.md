---
name: marketing-email-lifecycle
description: Use when writing or improving marketing e-mails - newsletter, welcome series, abandoned cart, after-sale follow-up, win-back of silent customers - or when e-mails land in spam, nobody opens or clicks, a list must be collected, cleaned or divided, or a sending domain must be set up (SPF, DKIM, DMARC, one-click unsubscribe). Delivers the texts, the rules of each flow and the setup notes; nothing is sent from here. Not for Hermes mailboxes or personal messages (hermes-expert), in-product texts ($design-expert:ux-copy), private messages on social networks (marketing-organic-social) or who may legally be written to (marketing-compliance).
---

<objective>
Writes to people who agreed to it, at a moment that makes sense for them, with one useful
thing each time, from an address that mailboxes trust. Customers who already bought are the
cheapest to bring back: this is often the first thing to repair, before any ad.
</objective>

# Marketing Email Lifecycle

## What this skill delivers

This plugin has **no way to send an e-mail**. It produces the texts, the trigger and exit rules, the segments, and a setup note. The user, or whoever manages their e-mail tool, puts them in place. Never use a script, a mailbox or another agent to send a campaign instead: without a proper tool there is neither unsubscribe nor proof of consent.

If the user has no tool, describe what it must do (consent kept, exclusion list, flows, one-click unsubscribe, domain authentication) and let them choose. No recommendation of a brand from memory.

## Agent Workflow

1. Read `marketing/context.md`: offer, voice, objections, proofs, goal.
2. Ask for, or find in `marketing/imports/`: how many addresses, where they come from, how they agreed, last sending, results of the last ten e-mails, tool used.
3. Consent unclear: [list-consent.md](references/list-consent.md) before writing a line.

## What to repair first

Read from top to bottom; stop at the first "no".

| Question | No: do this |
|---|---|
| Did these people agree, or did they buy and could they refuse? | Nothing is sent. [list-consent.md](references/list-consent.md) |
| Is the domain authenticated, and are complaints low? | [deliverability.md](references/deliverability.md) |
| Does a new subscriber get something within the hour? | Welcome series: [welcome.md](references/templates/welcome.md) |
| Does someone who abandons a cart or a booking get a message? | [flows.md](references/flows.md) |
| Does a customer hear from you after buying? | After-sale flow, same page |
| Are silent customers contacted, then removed? | [win-back.md](references/templates/win-back.md) |
| Is there a regular newsletter that people read? | One useful subject, a rhythm that can be held |

A flow set up once works every day; a newsletter has to be written each time. That is why flows come first.

## Steps for one e-mail or one flow

1. **Moment and person**: what has just happened to them?
2. **One purpose**: one action expected. Others are removed.
3. **Text**: rules below, then five subject lines.
4. **Rules**: trigger, delay, who does not get it, when it stops.
5. **Check**: `marketing-compliance` (claims, price, consent), links with the campaign name (`marketing-tracking`), reading on a phone, reading without images.
6. **Hand over**: file in `marketing/campaigns/<campaign>/emails/`, with the setup note.

## Writing

- **Sender**: a name that people recognise, always the same, the same address for the same kind of message. Gmail advises against a subject or an urgency in the sender's name.
- **Subject**: what is inside, in their words. No false "Re:" or "Fwd:": Gmail forbids it. Write five, keep the clearest.
- **Preview line**: continues the subject; does not repeat it.
- **First sentence**: about them, or the thing promised. Not "We are delighted to".
- **Body**: one subject, short paragraphs, readable without images. One button, whose text says what happens ("Choose my date").
- **End**: a person's first name, why they receive this, the address of the business, unsubscribe visible.
- **Tone**: written to one person. Read it aloud.

A plain e-mail that looks written by someone often serves a small business as well as a designed one; test it on your own list rather than believing either side.

## Judge

| Figure | Trust it for |
|---|---|
| Opens | Almost nothing: with its [privacy option](https://support.apple.com/guide/mail/protect-email-privacy-mlhlp1205/mac), Apple Mail loads images in the background when the message arrives, which tools may count as an opening (read on 2026-12-12). Use it only to spot a sudden fall |
| Clicks | Interest. Some security filters open links too: look at what happens on the page |
| Orders, bookings, replies | The real result, over a period fixed in advance |
| Unsubscribes | Normal at each sending. A jump says that subject, rhythm or source was wrong |
| Complaints | The alarm: [deliverability.md](references/deliverability.md) |

Compare with your own last ten sendings. To know what a flow really brings, leave a random part of the people without it: `marketing-measurement`.

## What to tell the owner

What is missing today and what it costs to leave it, the first flow to set up, the texts as they will arrive, the rules in plain words ("if they book meanwhile, the second message does not leave"), what they must do in their tool, and the date on which you will look at the result together.

## Reference Guide

| Topic | Reference | When to consult |
|---|---|---|
| **Flows** | [flows.md](references/flows.md) | Choosing and setting the series |
| **List** | [list-consent.md](references/list-consent.md) | Collecting, dividing, cleaning, old lists |
| **Arriving in the inbox** | [deliverability.md](references/deliverability.md) | Spam, new domain, large sendings |

| Template | Goes to |
|---|---|
| [welcome.md](references/templates/welcome.md) | `marketing/campaigns/<campaign>/emails/welcome.md` |
| [win-back.md](references/templates/win-back.md) | `marketing/campaigns/<campaign>/emails/win-back.md` |
