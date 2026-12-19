---
name: creative-testing
description: What to test first, how to set up a fair comparison on Meta and TikTok, what a small budget can and cannot decide, how to recognise fatigue and renew
when-to-use: Comparing ads, deciding a winner, or when an ad that worked gets expensive
---

# Creative Testing

Verified: 2026-12-12 | Refresh: 90d | Sources: https://www.facebook.com/business/help/1738164643098669, https://www.facebook.com/business/help/1346816142327858, https://business.meta.com/news/demystifying-creative-diversification/, https://ads.tiktok.com/resources/help/article/split-testing, https://ads.tiktok.com/resources/help/article/creative-best-practices. Isolating one variable per test is also the approach of `creative-testing-framework` in https://github.com/gmmh1/claude-paid-media-skills

## What to test, in order

1. **Angle**: which reason makes people act. Largest difference, decides everything after.
2. **Hook**, on the winning angle.
3. **Format**: filmed, animated, image, carousel.
4. **Offer**, if margin allows.
5. Text, button, length. Colours and commas are not worth a budget.

## Two ways to run it

| | Comparison test | Several ads together |
|---|---|---|
| How | Meta A/B test, TikTok Split Testing | Two to five different ads in one ad set or ad group |
| Who sees what | The audience is divided, nobody sees both | The platform sends more budget to what it expects to work |
| Answers | "Is A better than B?" | "Which ones do we keep running?" |
| Limit | One question at a time, needs volume | The less-shown ad was not proved worse |

In a comparison test, change one thing, keep the same budget on both sides, and write the hypothesis first. Meta advises against switching ads on and off by hand to compare them: the audiences overlap and the result is unreliable. TikTok names a winner only at 90% confidence.

For the second way, use ads that differ really: TikTok suggests 3 to 5 creatives per ad group, with big differences between them.

## With a small budget

Number of results and confidence are computed in `marketing-measurement`. Before launching, divide the test budget by the allowed cost per result: that is the number of results to expect at best.

To get a feel for it: with two ads, the same budget and 20 results in all, 15 against 5 is the smallest gap that chance alone would give less than one time in twenty. With 40, it is 27 against 13; with 100, 61 against 39 (two-sided binomial test). So:

- **The gap you hope for would show**: run the comparison on the final result.
- **It would not**: compare two very different angles, judge on an earlier step (watching, clicking), and write "indication, not proof". An ad people watch is not always one that sells.
- **A handful of results in all**: no test. Run the version with the best evidence, and learn from comments and calls.

Set the end date and the rule before starting. Do not stop at the first good day.

## Record

Fill [test-matrix.md](templates/test-matrix.md) before launch and complete it after. A test without a written lesson will be done again in six months. Losers stay in the file: they show which reasons do not work.

## Fatigue

The same people have seen the same ad too often: cost per result rises, frequency rises, the offer has not changed.

Meta shows two statuses in the Delivery column, for ad sets with a single creative:

| Status | Cost per result compared with your past ads |
|---|---|
| Creative limited | Higher, but less than twice |
| Creative fatigue | Twice or more |

It counts every recent exposure to the image or video, other campaigns of the Page included: putting the same video in a new campaign does not reset anything. With several ads in the ad set, or on another platform, watch the ad's own cost per result and frequency.

Before blaming the creative, check the season, the price, stock, tracking and a competitor's promotion.

Then:

1. Make a really different ad: another angle or another scene, not another background.
2. On Meta, leave the original running while the new one starts; Meta notes that keeping it active may give better results. On TikTok, add the new creative to the existing ad group.
3. Or widen the audience, if the message suits more people.

Plan the next ideas while the current ones still work: the test matrix always holds two angles in reserve.
