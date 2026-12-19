---
name: resampling
description: Bootstrap and permutation methods - when each applies, how to seed and validate them, block resampling for time order, and their limits
when-to-use: No formula fits the statistic, the distribution is unknown or skewed, a difference of groups must be tested without a table, an interval must be validated by simulation
---

# Resampling

Verified: 2026-12-17 | Sources: measured by [resample-inference.md](templates/resample-inference.md) (Bun) and [stdlib-inference.md](templates/stdlib-inference.md) (python3 3.9.6), both executed 2026-12-17.

## Two tools, two questions

| Tool | Question | How |
|------|----------|-----|
| **Bootstrap** | how uncertain is this estimate? | resample the data with replacement, recompute the statistic, take quantiles |
| **Permutation test** | could this difference be chance? | shuffle group labels, recompute, count results as extreme as observed |

Both are only as good as the data represent the population: they cannot invent information a small or biased sample lacks.

## Make it reproducible and checkable

1. **Seed.** A seeded generator (the template's `mulberry32`; `random.Random(seed)` in Python) and the seed in the result. Python's and the template's generators differ: do not expect identical draws across runtimes, expect statistically equivalent results.
2. **Enough resamples.** 2000-5000 for intervals, 5000 or more for permutation p-values; the p-value is `(extreme + 1) / (permutations + 1)`, never exactly 0.
3. **Validate by simulation.** Generate data from a known truth, apply the whole procedure 400 times, count coverage. Measured: percentile bootstrap covered 93.0% at n = 30. The accepted band is stated in the script; a method outside it is not used.
4. **Cross-check against a formula** where one exists: the template compares the bootstrap interval with the normal-approximation interval and requires agreement within 0.06 on a standard normal sample of 50 (measured: [-0.216, 0.238] against [-0.227, 0.244]).

## Limits

- Percentile bootstrap undercovers for small n, skewed statistics and extreme quantiles; the maximum and minimum cannot be bootstrapped.
- Dependent data (time series, clusters) need block or cluster resampling; resampling individual points understates uncertainty.
- Permutation tests assume exchangeability under the null: valid for randomised assignment, dubious for observational groups that differ in other ways.
- Heavy computation: a million resamples of a large statistic is slow; reduce the statistic's cost first.

## Effect size

Cohen's d (difference of means over the pooled sample standard deviation) is in the template. Report it with the interval; a tiny p-value on a negligible effect is a large-sample artefact.

## Routes

Bun: the TypeScript template, no library needed beyond the optional cross-check. python3: the stdlib template. Optional tier: scipy and statsmodels when uv exists, as an independent cross-check of the template ([uv-tier.md](uv-tier.md), not executed here).
