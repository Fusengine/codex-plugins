---
name: marketing-landing-cro
description: Use when visitors come but do not buy, book, call or fill in the form, when an ad needs a page, or when a page, an offer, a form or a checkout must convert better - "lots of clicks and no orders", "review my landing page", "what should we test?". Finds what stops people, writes the page brief and the texts, and orders the changes. Not for how the page looks (design-expert), building it (the framework experts), interface texts ($design-expert:ux-copy), organic search intent ($seo:seo-sxo), tags (marketing-tracking) or test statistics (marketing-measurement).
---

<objective>
Makes the page keep the promise of the ad, answer what holds people back, and ask for one
easy action. Most small-business pages do not need a test: they need their obvious faults
repaired first.
</objective>

# Marketing Landing CRO

## Agent Workflow

1. Read `marketing/context.md`: customer, trigger, objections, proofs, goal, left per sale.
2. Get the page address, the ads or posts that lead to it, and the action that counts.
3. Check that this action is counted correctly (`marketing-tracking`). If not, that comes first: an "unconverting" page is sometimes a broken tag.
4. Open the page as a visitor would: phone size first, then desktop. `browser_open`, `browser_navigate`, `browser_screenshot`; close the session. Go as far as the last step without sending anything: no test order, no form sent, unless the user asks.

## Read before judging

| Question | Where |
|---|---|
| How many visits, how many actions, over what period, by source and device? | Analytics export |
| Where do they leave? | Pages or steps of the form |
| What do people ask before buying? | Messages, comments, calls, reviews |
| How fast is it on a phone? | https://pagespeed.web.dev, field data when it exists |

No figures at all: give an expert reading, titled as such, and propose what to count from now on. Facts, hypotheses and what is missing stay in three lists.

## Go through the page

Stop at the first serious fault; what follows depends on it.

| # | Question | Fault | Reference |
|---|---|---|---|
| 1 | Does it open, quickly, on a phone? | Over 2.5 s for the main content, a banner covering everything | [message-match.md](references/message-match.md) |
| 2 | Within five seconds: what is it, for whom, what next? | Slogan, photo without information, three buttons | Same |
| 3 | Is it what the ad promised, in the same words? | Other product, other price, home page | Same |
| 4 | Is the offer clear: what I get, the total price, when, what if it doesn't suit me? | Price hidden, delivery discovered at the end | [offer-proof.md](references/offer-proof.md) |
| 5 | Are the three main objections answered, with a proof next to each? | "Quality" without evidence | Same |
| 6 | Is the action easy and safe? | Account required, useless fields, error without explanation | [forms.md](references/forms.md) |

Five seconds: show the capture of the first screen to someone who does not know the business, hide it, and ask them the three questions. The agent's own reading is not that test: label it.

## Decide

| Situation | Decision |
|---|---|
| A plain fault (broken link, different price, missing total) | Repair it, no test |
| Several things to improve, little traffic | Do them together, compare before and after with care ([test-backlog.md](references/test-backlog.md)) |
| Enough conversions for a test | One hypothesis at a time |
| The page is good, the visitors do not buy | Look at who comes: targeting, promise of the ad |
| Many details are fine, nobody wants the offer | The offer, not the colour of the button |
| Low basket, high advertising cost | Compute first: no page saves a sale that loses money ([funnel-kpis.md](../marketing-method/references/funnel-kpis.md)) |

## Hand over

You decide the promise, the order, the texts, the proofs and the test. Then, through the lead:

| To make | Who | Give |
|---|---|---|
| Layout, visual | `design-expert` | [page-brief.md](references/templates/page-brief.md) |
| Page, form, speed | The framework expert | The brief and the design |
| Counting the action | `marketing-tracking`, then the framework expert | The action, where it succeeds |

On a site managed by a third party, the brief goes to that person. You do not change a live page.

## Rules

1. One page, one audience, one action.
2. Nothing false to convert: no invented scarcity, fake countdown, false review, hidden cost, box ticked in advance. It is banned in the EU, and refunds cost more (`marketing-compliance`).
3. No promised uplift. "It should help because..., we will know on..."
4. A rate found in an article says nothing about this page: compare it with itself.

## What to tell the owner

The fault that costs most, shown on a capture, and why. The three changes to make, in order, with the text ready to paste. What will be counted, and when you will look again. Example: "People arrive for the Saturday class and land on the home page. I'd send them to the class page, with the price and the next three dates at the top."

## Reference Guide

| Topic | Reference | When to consult |
|---|---|---|
| **Promise, first screen, speed** | [message-match.md](references/message-match.md) | Visitors leave at once |
| **Offer and proofs** | [offer-proof.md](references/offer-proof.md) | They read and do not decide |
| **Forms and checkout** | [forms.md](references/forms.md) | They start and give up |
| **What to change first, tests** | [test-backlog.md](references/test-backlog.md) | Ordering ideas, reading a result |

| Template | Goes to |
|---|---|
| [page-brief.md](references/templates/page-brief.md) | `marketing/campaigns/<campaign>/page-brief.md` |
| [hypothesis.md](references/templates/hypothesis.md) | `marketing/campaigns/<campaign>/page-tests.md` |
