---
name: forecast-evaluation
description: Judging a forecast honestly - rolling-origin backtests, error measures (MAE, MASE), baselines, leakage, interval coverage
when-to-use: Comparing forecasting models, reporting forecast accuracy, deciding whether a model is worth deploying
---

# Forecast Evaluation

Verified: 2026-12-17 | Sources: MASE definition https://en.wikipedia.org/wiki/Mean_absolute_scaled_error (scaled by the in-sample naive error; values above 1 mean the naive method did better in sample); numbers from [forecast-backtest.md](templates/forecast-backtest.md), executed 2026-12-17.

## The procedure

1. **Rolling origin.** At each origin, train on data before it, forecast the horizon, score against what followed, advance the origin. The template uses origins 48, 54, ..., 84 on 96 points with horizon 12 (7 origins).
2. **Baselines first.** Naive and seasonal naive are the floor. Report them in the same table; a model that does not beat the better baseline is not a model worth running.
3. **One scale-free error.** MASE compares across series of different scales and handles zeros, unlike percentage errors. Name the scaling lag (1 for non-seasonal, m for seasonal): the template uses lag 12.
4. **Average over origins and report the spread**, not one lucky origin.

Measured table (seeded synthetic series, mean MASE over 7 origins): naive 1.304, seasonal naive 0.950, Holt-Winters 0.255.

## Leakage checklist

- Parameters, scaling and feature statistics computed on training data only.
- No information from the future in features (a centred moving average uses future points).
- Hyperparameter search inside the training window, not on the test origins.
- Random shuffling of time-ordered data is leakage; split by time.

## Intervals

Check coverage: a nominal 80% interval should contain about 80% of the actuals over the backtest. Narrower coverage means overconfidence. Report empirical coverage next to the interval.

## Known-answer test

Run the model on a series it must reproduce exactly (noiseless trend + season). Error must be at rounding level (3.1e-15 in the template). It catches initialisation and indexing bugs that noisy data hides.

## Reading results

- A MASE below 1 is relative to the chosen baseline scale, not an absolute quality statement.
- With few origins the ranking of close models is noise; state the number of origins.
- Re-run the backtest after any data refresh; accuracy drifts when the series changes.

## Out of scope here

Kalman filters and state-space tracking: science-signals-sensors. Machine-learning pipelines on tabular data: the `data-scientist` agent ([agent file](../../../agents/data-scientist.toml)) with [science-ml-modelling](../../science-ml-modelling/SKILL.md), and anomaly detection with [science-anomaly-detection](../../science-anomaly-detection/SKILL.md); both reuse this evaluation protocol. Deep models are out of scope for the plugin. Ad attribution and test reading: `plugins/marketing-expert/skills/marketing-measurement/references/test-statistics.md`.
