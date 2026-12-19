---
name: robust-baselines
description: Median/MAD modified z-score, IQR fences, seasonal per-phase baselines, Holt-Winters residuals (owned by science-statistics-forecasting) and count baselines with a Poisson tail
when-to-use: Building the "normal" against which a point is judged, on a series or on per-key counts
---

# Robust Baselines

Verified: 2026-12-17 | Sources: NIST e-Handbook 1.3.5.17 Detection of Outliers (https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm); seasonal profile and its known-answer check measured in [robust-detector-ts.md](templates/robust-detector-ts.md) (bun 1.4.5).

## Why robust

A mean and a standard deviation computed on data that contains the anomaly are pulled toward it, so the anomaly hides itself (masking). NIST also notes that a plain z-score is bounded by (n-1)/sqrt(n) for n points, so with small n it can never cross a large threshold. The median and the MAD (median absolute deviation) move little when a few points are wild.

## Modified z-score

`M = 0.6745 (x - median) / MAD`. Iglewicz and Hoaglin recommend labelling |M| > 3.5 as a potential outlier (NIST 1.3.5.17). The NIST page also frames this as labelling for investigation, under an approximately normal assumption, not proof of an error.

- 1.4826 x MAD estimates the standard deviation of normal data; 0.6745 is its inverse. Use the scaled MAD when another rule needs a sigma (CUSUM, EWMA limits).
- MAD = 0 happens on discrete or heavily tied data (most hours have 0 failed logins). Then the score divides by zero. Switch to a count baseline (below), or floor the MAD at the measurement resolution and say so.
- IQR fences (Q1 - 1.5 IQR, Q3 + 1.5 IQR) are the box-plot rule, equally robust and easier to explain to non-statisticians. They are quantile based, so they tolerate skew better than M.

## Seasonal baselines

Traffic, logins and sales depend on the hour and the weekday. Compare each point with the same phase:

1. Profile: the median of the training values at each phase (hour of day, or hour of week when weekends differ).
2. Residual: value minus the profile of its phase.
3. Score the residual with M, using the MAD of the training residuals.

Two full seasons per phase is the minimum. With 14 values per hour the template's profile deviates at most 3.27 from the true season (noise sd 4).

**Known-answer check:** on synthetic data with a known season, the fitted profile must reproduce it. Shuffling the timestamps destroys the season and must make this check fail. In the template the deviation jumps from 3.27 to 44.41. A check that still passes on shuffled time is not testing the season.

When there is a trend as well as a season, use the one-step residuals of the Holt-Winters model owned by science-statistics-forecasting ([forecast-backtest.md](../../science-statistics-forecasting/references/templates/forecast-backtest.md), which exports `holtWintersForecast`). Do not rewrite a second Holt-Winters here.

## Count baselines

Events per key and window (failed logins per account per 10 minutes, requests per IP per minute) are counts, often mostly zeros:

- Per key, store a high quantile of its own history (p99 of hourly counts) or a rate λ.
- For a rate λ, the chance of seeing k or more events in a window is the Poisson upper tail `P(X >= k) = 1 - sum_{i<k} e^-λ λ^i / i!`. Alert when this tail falls below the per-window budget. Compute it in Bun with a loop over i, or with `simple-statistics` 8.0.0 `poissonDistribution` (check the API with Context7 before use; not executed here).
- Counts are overdispersed in practice (bursty humans, batch jobs), so a Poisson tail is too optimistic. Calibrate the threshold on clean history ([alert-budget.md](alert-budget.md)) rather than trusting the tail probability.

## Pitfalls

- A baseline fitted on the window being scored is leakage: fit strictly before ([evaluation.md](evaluation.md)).
- Time zones: a per-hour profile in UTC mixes users in different zones. Normalise the timestamp parsing first (science-data-preparation).
- Holidays and releases are real regime changes. Mark them, or the next week's baseline learns them.
