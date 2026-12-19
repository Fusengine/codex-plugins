---
name: inference
description: Confidence intervals, hypothesis tests, their assumptions, effect sizes and multiple comparisons, with the Bun and python3 stdlib routes
when-to-use: Before reporting that a difference or an estimate is real, choosing an interval or a test, checking assumptions
---

# Inference with Stated Uncertainty

Verified: 2026-12-17 | Sources: measured by [resample-inference.md](templates/resample-inference.md) and [stdlib-inference.md](templates/stdlib-inference.md); Wilson interval https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval; Python statistics module https://docs.python.org/3.9/library/statistics.html. Ad tests (conversion rates, equal budgets, period comparisons) are read with `plugins/marketing-expert/skills/marketing-measurement/references/test-statistics.md`; do not redo them here.

## Report an estimate, an interval and an effect size

A p-value alone says only that the data are unlikely under one assumption. Always give: the estimate, an interval at a stated level (95% unless the question sets another), the effect size in the unit the reader cares about (and Cohen's d for standardised differences), the sample size and the seed of any resampling. Measured example: groups shifted by one standard deviation gave p = 0.0002 and Cohen d = 1.10; identical groups gave p = 0.965.

## Choose the interval

| Quantity | Interval | Route |
|----------|----------|-------|
| Mean, n >= 30, roughly symmetric | normal approximation `mean +- 1.96 sd / sqrt(n)` | `statistics.NormalDist`, closed form |
| Mean, small n | t-based (needs a t quantile) or bootstrap | t quantile: uv tier; else bootstrap |
| Proportion | Wilson score interval, never `p +- z se` at small n | stdlib template |
| Median, odd statistics, no formula | percentile bootstrap | resampling templates |
| Difference of means | bootstrap or permutation | [resampling.md](resampling.md) |

Measured coverage of a nominal 95% interval for a mean, n = 30, 400 experiments: bootstrap 93.0% (Bun, seed 2026), normal 94.3% and bootstrap 95.0% (python3, seed 2026). Coverage varies with the seed and sample: test the method by simulation when it matters.

## Assumptions before a test

1. **Independence.** Repeated measures, clusters and time series violate it; the interval is too narrow. Resample whole clusters or blocks.
2. **Distribution shape.** Heavy tails and outliers break mean-based tests; look at the data and use a rank or permutation test.
3. **Equal variances.** Default to the unequal-variance form.
4. **Sample size.** Decide it before looking ([power-sample-size.md](power-sample-size.md)).

A test run without checking its assumptions reports the assumptions it silently made; list them in the result.

## Multiple comparisons

Testing k hypotheses at 5% each produces about 0.05 k false positives. Choose the correction before looking: Bonferroni (divide alpha by k, simple and conservative) or a false-discovery-rate procedure for many tests. Report how many comparisons were made, including the ones that were dropped.

## Optional stopping

Peeking at a running experiment and stopping when p < 0.05 inflates false positives. Fix the sample size, or use a sequential method designed for it; do not improvise one.

## Bun and stdlib support

`simple-statistics` 8.0.0 (npm, 2026-10-28) provides `mean` and `sampleStandardDeviation`, used here only as a cross-check of the template's own code. The python3 stdlib offers `fmean`, `stdev`, `median` and `NormalDist` in 3.9. t and chi-square quantiles, exact tests and GLMs need the optional tier: [uv-tier.md](uv-tier.md).
