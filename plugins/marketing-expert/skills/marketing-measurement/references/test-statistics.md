---
name: test-statistics
description: How many results a test needs before launch, how to tell a winner from chance for rates and for equal budgets, how to compare two periods, with ready commands and examples checked by script
when-to-use: Before launching a test, before declaring a winner, and before saying that a figure rose or fell
---

# Tests and Chance

Verified: 2026-12-12 | Refresh: 90d | Sources: https://www.itl.nist.gov/div898/handbook/prc/section2/prc242.htm (method for sample sizes of proportions), https://www.linkedin.com/help/lms/answer/a525922, https://support.google.com/google-ads/answer/10682377, https://www.facebook.com/business/help/1738164643098669. Every figure below was computed by script, and the sample sizes checked by simulation

Two settings everywhere below: a false winner at most once in twenty, and a real difference found four times in five.

## Before: how many results?

Count **results**, not impressions. Two cases.

**Same budget on two ads, compare the number of results.** Results needed in all, both ads together:

| The better ad is really | Results needed | Budget at 26 EUR per result |
|---|---|---|
| 1.2 times better | 950 | 24,700 EUR |
| 1.3 times | 470 | 12,220 EUR |
| 1.5 times | 210 | 5,460 EUR |
| Twice as good | 75 | 1,950 EUR |
| Three times | 35 | 910 EUR |

**Two pages or two e-mails, compare rates.** Visitors needed for **each** version:

| Current rate | To see +20% | To see +50% | To see x2 |
|---|---|---|---|
| 1% | 42,700 | 7,750 | 2,320 |
| 2% | 21,100 | 3,820 | 1,140 |
| 3% | 13,900 | 2,510 | 750 |
| 5% | 8,160 | 1,470 | 430 |
| 10% | 3,840 | 680 | 200 |

How to use them: divide the budget, or the traffic, by what is needed. Not affordable means: test something bolder, judge an earlier and more frequent step (and call it an indication), or do not test and choose on judgment. A small business tests big ideas, not button colours.

Fixed minimums: LinkedIn's A/B test asks for 700 USD in total, 20 USD a day and 14 days. Run full weeks, at least two.

## After: is it a winner?

**Same budget, number of results.** Smallest gap that chance gives less than once in twenty:

| Results in all | Winner from | Results in all | Winner from |
|---|---|---|---|
| 10 | 9 against 1 | 60 | 39 against 21 |
| 20 | 15 against 5 | 100 | 61 against 39 |
| 30 | 21 against 9 | 200 | 115 against 85 |
| 40 | 27 against 13 | 400 | 221 against 179 |

Any other numbers, exact calculation:

```bash
python3 -c "
from math import comb
a, b = 18, 12
n, k = a+b, max(a, b)
print(min(1, 2*sum(comb(n, i) for i in range(k, n+1))/2**n))"
```

It prints the probability of a gap at least this large by chance: 0.36 for 18 against 12, so nothing is shown. Below 0.05, call it a winner. Only valid when both ads spent the same; otherwise compare costs per result, knowing that the rule becomes approximate.

**Rates.** Example: 60 sales out of 3,000 visitors against 84 out of 3,000.

```bash
python3 -c "
from math import sqrt
from statistics import NormalDist
c1, n1, c2, n2 = 60, 3000, 84, 3000
p1, p2, p = c1/n1, c2/n2, (c1+c2)/(n1+n2)
z = (p2-p1)/sqrt(p*(1-p)*(1/n1+1/n2))
e = 1.96*sqrt(p1*(1-p1)/n1+p2*(1-p2)/n2)
print('chance', round(2*(1-NormalDist().cdf(abs(z))), 3), 'gain', round((p2-p1-e)/p1, 2), 'to', round((p2-p1+e)/p1, 2))"
```

Result: chance 0.043, gain between 1% and 79%. B is probably better than A. How much better is nearly unknown, so do not announce "+40%". With fewer than about 10 results on one side, this calculation is not reliable.

## Two periods

"Sales fell from 42 to 30." Quick rule: two counts differ more than chance usually allows when the gap is larger than **2 x the square root of their sum**.

| Periods | Gap | Limit | Reading |
|---|---|---|---|
| 42, then 30 | 12 | 2 x √72 = 17 | Chance can explain it |
| 140, then 100 | 40 | 2 x √240 = 31 | Something changed: look for what |

For periods of the same length and similar budget. Close to the limit, use the exact calculation above. Single figures also carry a range: 10 results are compatible with a true level of 5 to 18, 30 with 20 to 43, 100 with 81 to 122.

## Mistakes that create false winners

| Mistake | Effect | Instead |
|---|---|---|
| Looking every day and stopping when it wins | Chance is given many tries | Fix the number of results or the date first |
| Ten versions at once | One of them wins by luck | Two versions, or confirm the winner in a second test |
| Choosing the metric afterwards | There is always one that wins | One result, written before |
| Cutting by age, device and city afterwards | Same | Treat it as an idea for the next test |
| Letting the platform spread the budget, then calling the less shown ad a loser | It was not compared | A comparison test, with the audience divided |
| Reading during a holiday or a sale | The winner is the one for that week | Say it, or wait |

The platforms have their own thresholds: LinkedIn accepts a result from one chance in ten, less strict than here. Google advises 4 to 6 weeks when an experiment is still undecided.

## No winner at the end

It is a result: the two versions are close enough for the difference not to matter at this size. Keep the cheaper or the simpler one, write the lesson, and test a larger difference next.
