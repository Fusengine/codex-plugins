---
name: time-series
description: Time-series structure and models - trend, seasonality, differencing, exponential smoothing (Holt-Winters) and ARIMA, with the Bun route proven and statsmodels as optional tier
when-to-use: Describing or forecasting data ordered in time, choosing a model class, checking that a model captures trend and seasonality
---

# Time Series

Verified: 2026-12-17 | Sources: Holt-Winters measured by [forecast-backtest.md](templates/forecast-backtest.md) (Bun 1.4.5); statsmodels `ETSModel` signature https://www.statsmodels.org/stable/generated/statsmodels.tsa.exponential_smoothing.ets.ETSModel.html and `ARIMAResults.get_forecast` https://www.statsmodels.org/stable/generated/statsmodels.tsa.arima.model.ARIMAResults.get_forecast.html (statsmodels 0.15.0, requires Python >=3.10).

## Look before modelling

1. Plot or tabulate the series: level, trend, seasonal period, outliers, gaps, changes of regime.
2. Check regular spacing; fill or flag gaps explicitly, never silently.
3. Decide the horizon and the unit of success before choosing a model ([forecast-evaluation.md](forecast-evaluation.md)).

## Components

`y = trend + seasonality + remainder` (additive) or a product (multiplicative, when seasonal swings grow with the level). Choose multiplicative when the amplitude scales with the level, or transform with logs and stay additive.

## Model classes

| Class | Use | Route |
|-------|-----|-------|
| Naive, seasonal naive | the baseline every model must beat | own code, 3 lines |
| Exponential smoothing (level, trend, season) | most business and sensor series with stable structure | Holt-Winters additive in the Bun template; `ETSModel` (statsmodels, optional tier) |
| ARIMA / SARIMA | autocorrelated series after differencing | statsmodels `ARIMA` and `get_forecast` (optional tier); no verified Bun library, state `not verified` rather than faking |
| Regression with calendar features | known drivers, holidays | [regression.md](regression.md) |

The Bun `arima` package (0.2.8, 2026-02-15) is young and unverified here: not used.

## What the Holt-Winters template teaches

- Initial values matter: the first version of the template initialised the level at the middle instead of the end of the first season and failed its noiseless test (MASE 0.108 instead of 3.1e-15). A known-answer series (exact trend + season, no noise) exposes this class of bug in seconds.
- Parameters are fitted on the training window only, one-step errors, coarse grid. Fitting on the evaluation window is leakage.
- On the seeded synthetic series: naive 1.304, seasonal naive 0.950, Holt-Winters 0.255 mean MASE over 7 origins. Real series will differ; the ranking is a result only for that data.

## Stationarity and differencing

Many models assume a stable mean and variance. Differencing (`y_t - y_{t-1}`, or lag m for seasonality) removes trend and seasonality; check that differencing did not over-differentiate (variance of the differenced series grows). Formal unit-root tests live in statsmodels (optional tier); without uv, use the visual and variance checks and say so.

## Uncertainty

A forecast is a distribution. Report intervals; for models without a closed form, simulate future paths or bootstrap residuals in blocks. Intervals from in-sample residuals are too narrow; calibrate them on backtest errors (coverage of the 80% interval over the origins should be near 80%).

## Pitfalls

Structural breaks (price change, new sensor), outliers dominating the squared-error fit, too little history (fewer than two full seasons cannot estimate seasonal terms), and forecasting a horizon longer than the evidence supports.
