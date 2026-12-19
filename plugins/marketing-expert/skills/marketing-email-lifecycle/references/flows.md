---
name: flows
description: The e-mail series worth setting up - welcome, abandoned cart or booking, after the purchase, second purchase, win-back - with trigger, content of each message, exit rule, and how they give way to one another
when-to-use: Designing or correcting an automatic e-mail series
---

# Flows

Verified: 2026-12-12 | Refresh: 90d | Sources: method of this plugin; commercial or service message: https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business

The delays below are starting points to adapt to how long people take to decide, not measured optima.

## The series

| Series | Starts when | Messages | Stops when |
|---|---|---|---|
| Welcome | They subscribe | 1. At once: the thing promised, what will follow. 2. After 2 days: the main objection, with a proof. 3. After 5 days: a simple offer or an invitation | They buy, or the end |
| Abandoned cart or booking | Cart or form left for an hour, address known and usable | 1. After 1 to 4 hours: what they left, the link back, an answer to the frequent question. 2. The next day: help from a person. No third | They buy |
| After the purchase | Order or booking | 1. At once: confirmation (service). 2. Just before use: how to prepare. 3. After use: "how did it go?", reply read by a person. 4. Later: ask for a review | Complaint: a person takes over |
| Second purchase | The usual time between two purchases has passed | 1. What goes with the first one, or the next step. 2. The week after: a customer's question answered | They buy |
| Win-back | No purchase for twice the usual time | Two or three messages, then silence ([win-back.md](templates/win-back.md)) | They click or buy; otherwise excluded from sendings |

The **usual time** comes from the order export: for customers with at least two orders, the median number of days between them. Not enough repeat customers: ask the owner, and mark it as assumed.

## Which rule wins

Without an order of priority, a customer receives four messages in a day.

1. Service messages always leave.
2. Then: complaint in progress (no marketing at all), abandoned cart, after the purchase, welcome, second purchase, win-back, newsletter.
3. One marketing e-mail a day at most for one person, and a weekly ceiling that the user chooses.
4. Entering a series removes the person from lower ones.

## Service or marketing?

A confirmation, a delivery notice or a security alert is a service message: no marketing consent needed, and no hidden advert in it. Add an offer, and the message may become commercial: in the United States its main purpose decides, judged by the subject line and what comes first. The safest: two separate messages.

An abandoned-cart reminder is marketing: the person needs to have agreed, or to be covered by the customer exception of their country (`marketing-compliance`, personal data). Someone who typed an address without ordering is usually not a customer.

## Discounts

Not in the first message: it teaches people to leave their cart to be paid. Answer the obstacle first (delay, size, trust, payment). If a discount is given, it has a real end date, and its cost per sale was computed ([funnel-kpis.md](../../marketing-method/references/funnel-kpis.md)).

## Asking for a review

To everyone who bought, not just the happy ones; no reward for a good mark; one reminder at most. Rules: `marketing-compliance`, claims.

## Setup note

Deliver this with the texts, so that whoever sets it up does not have to guess:

```markdown
# Flow: <name>

Starts when:                          Who: <segment>          Never: <exclusions>
Stops when:                           Ceiling: 1 a day, <n> a week
Sender name and address:              Replies read by:

| # | Delay | Condition | File | Link with campaign name |
|---|---|---|---|---|

Test before switching on: a real address enters, buys in the middle, and receives nothing more.
Looked at on: YYYY-MM-DD, on: <orders, replies>
```
