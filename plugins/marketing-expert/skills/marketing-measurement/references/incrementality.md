---
name: incrementality
description: Measuring what ads really add - platform lift tests and who can get one, and the pause, region and holdout tests a small business can run itself, with a worked example and its margin of error
when-to-use: Before stopping, doubling or defending a channel, or when a platform's figures look too good to be true
---

# What the Ads Really Add

Verified: 2026-12-12 | Refresh: 90d | Sources: https://support.google.com/google-ads/answer/12003020, https://developers.facebook.com/documentation/ads-commerce/marketing-api/guides/lift-studies, https://www.facebook.com/business/help/2366718460372682, https://www.linkedin.com/help/lms/answer/a7409462, https://business.meta.com/news/click-attribution/. Calculations checked by script

The only question that sets a budget: how many sales would disappear without these ads? It takes a comparison with people, places or weeks **without** the ads.

## Is it worth testing?

Yes when the answer would change a sum that matters, and the effect hoped for is large enough to be seen. No when the channel costs little, or sells so rarely that no test can speak: then decide on the total cost per new customer.

## The platforms' own tests

Part of the audience is kept away from the ads, and the two groups are compared.

| Platform | Access |
|---|---|
| Google Ads, Conversion Lift | Not in every account: through a Google representative |
| Meta, Conversion Lift | Meta describes access as limited: through a representative |
| LinkedIn, Conversion Lift | 30 to 90 days, and 80,000 USD of budget in the campaigns tested |

Meta's incremental attribution is offered to everyone, but it is a prediction by a model, not a test.

In practice a small business uses one of the three methods below.

## 1. Regions

For a shop network, a delivery business or any sale with a place. Two groups of similar regions; ads change in one only, for at least two full buying cycles.

Extra sales = sales during, in the test region, minus (its sales before x growth of the control region).

| Invented example | Before | During |
|---|---|---|
| Region A, ads switched on, 800 EUR | 200 | 260 |
| Region B, nothing changed | 100 | 110 |

Expected in A without ads: 200 x 110 / 100 = 220. Extra: 260 - 220 = **40 sales**, or 20 EUR each.

Now the margin: with numbers of this size, chance alone makes the result anything from 45 sales lost to 101 gained. The test says "perhaps". With ten times more sales (2,000 to 2,600 and 1,000 to 1,100), the same 400 extra sales would lie between 160 and 617: the effect exists, its size is still vague.

```bash
python3 -c "
from math import *
a0, a1, b0, b1 = 200, 260, 100, 110
r = (a1/a0)/(b1/b0); s = 1.96*sqrt(1/a0+1/a1+1/b0+1/b1)
print([round(a1*(1-1/x)) for x in (r*exp(-s), r, r*exp(s))])"
```

It prints the low end, the estimate and the high end of extra sales. Zero inside the range: not proven. The calculation assumes that only chance and the ads separate the regions; a fair, a competitor or bad weather in one of them adds error it does not see.

## 2. Pause

Stop one channel for two to four weeks, keep everything else. Compare the **ledger** with the weeks before and the same weeks last year.

- Agree first: which weeks (no holiday, no sale), which result, what loss ends the pause early.
- It is a change on the account: the user asks for it, and `marketing-connect` applies. Plan the restart, since some campaigns start learning again.
- Read new customers, not orders: regular customers come back without ads.
- A pause shows the short-term effect. Ads that build a name are missed later.
- A good first candidate is the ads on the business's own name, when no competitor advertises on it. Check that first.

## 3. Holdout on a list

For e-mail, messages or ads to a customer list: draw 10 to 20% of the list at random and send them nothing. Compare purchases per person in the two groups with the two-rates calculation of [test-statistics.md](test-statistics.md).

Groups of different sizes: compare rates, then multiply the difference by the number of people who received the ads. The smaller the group without ads, the wider the margin.

Invented example: two groups of 30,000 people, 135 buyers with ads and 90 without. Extra: 45 customers. If the ads cost 1,800 EUR, each extra customer cost 40 EUR, while a platform crediting itself with all 135 would show 13.33 EUR.

## Decide

| Result | Decision |
|---|---|
| Extra sales proven, cost per extra sale under the allowed cost | Keep; raise step by step, since the next euro brings less |
| Proven, but too expensive | Reduce, or change the offer and the creative |
| Zero inside the range | Not proven, which is not "useless". Test longer or larger, or decide on the total cost |
| Sales do not fall at all after a long, clean pause | Leave it off, and put the money on the next test |

Write in the report: method, dates, what else happened, the range, the decision.
