---
name: science-statistics-forecasting
description: Use when data must answer a question with stated uncertainty - descriptive statistics, confidence and credible intervals, hypothesis tests and their assumptions, regression and its diagnostics, bootstrap and permutation tests, Bayesian estimation, general power and sample size, time-series decomposition and forecasting (Holt-Winters, ARIMA) with rolling-origin backtests against naive baselines - proven with Bun + TypeScript or the Python standard library, with statsmodels only as an optional uv tier. Not for ad-test and attribution reading (marketing-measurement), Kalman filters and sensor fusion (science-signals-sensors) or machine-learning pipelines (science-ml-modelling, owned by the data-scientist agent).
---

<objective>
Covers every question where data must be turned into a claim with its uncertainty: intervals
and tests with their assumptions, regression with residual diagnostics, resampling,
Bayesian updates, sample-size planning, and time-series forecasting judged by backtest. Each
method is proven by simulation (coverage, power) or against a known answer, never by assertion.
The evaluation protocol is loaded by the `data-scientist` agent
([agent](../../agents/data-scientist.toml)), whose [science-ml-modelling](../science-ml-modelling/SKILL.md)
and [science-anomaly-detection](../science-anomaly-detection/SKILL.md) skills reuse it. Not covered:
ad tests and attribution (marketing-measurement), state-space filters (science-signals-sensors),
ML pipelines ([science-ml-modelling](../science-ml-modelling/SKILL.md)).
</objective>

# Statistics and Forecasting

## Agent Workflow (mandatory)

Before any statistical work, launch in parallel (single message, one `spawn_agent` call each; helpers only):

1. **explore-codebase** - find the data files, existing analysis code, seeds and conventions
2. **research-expert** - re-check library versions and statistical method definitions at official sources

Then confirm each library call with `mcp__context7__query-docs` (an MCP call, not a sub-agent). Detect the runtime (`command -v bun python3 uv`) and follow science-compute-verify for the proof line. Ad-test questions go to marketing-measurement. After writing files in a repo, run **sniper**.

---

## Overview

| Question | Method | Reference |
|----------|--------|-----------|
| How uncertain is this estimate? | interval (normal, Wilson, bootstrap) | [inference.md](references/inference.md), [resampling.md](references/resampling.md) |
| Is this difference real? | permutation test + effect size | [resampling.md](references/resampling.md) |
| What relationship, and is the model right? | OLS + residual diagnostics | [regression.md](references/regression.md) |
| Small sample, prior knowledge | conjugate or grid posterior | [bayesian.md](references/bayesian.md) |
| How many observations? | formula + simulation | [power-sample-size.md](references/power-sample-size.md) |
| What will the series do? | baselines, Holt-Winters, ARIMA | [time-series.md](references/time-series.md) |
| Is the forecast any good? | rolling-origin backtest, MASE | [forecast-evaluation.md](references/forecast-evaluation.md) |
| Needs statsmodels or scipy | only if `uv` exists | [uv-tier.md](references/uv-tier.md) |

---

## Critical Rules

1. **Assumptions before the test.** List independence, shape and variance assumptions in the result; resample blocks or clusters when data are dependent.
2. **Estimate, interval, effect size and n** in every result; a p-value alone is not a result.
3. **Prove the method by simulation**: coverage of intervals, power of tests, on data with a known truth. A method outside its accepted band is not used.
4. **Forecasts are judged on held-out time**, by rolling origin, against naive and seasonal-naive baselines; a model that does not beat the better baseline is reported as not worth deploying.
5. **Fix and record seeds**; seeds differ per runtime, so compare across runtimes by statistics, not by draws.
6. **A known-answer test next to every model** (an exactly reproducible series, a known posterior).
7. **Ad tests and attribution are not rebuilt here**: read `plugins/marketing-expert/skills/marketing-measurement/references/test-statistics.md`.
8. **Bun first, `python3` stdlib second, uv last and optional**; never install uv; a statsmodels-only result without uv is `not verified - needs uv for statsmodels`.

---

## Architecture

```
scratch/stats/<topic>.ts      # Bun script: data (or generator with seed) + method + validation + printed result
scratch/stats/<topic>.py      # python3 stdlib script (3.9-safe), run with python3 -I
data/                         # inputs, never committed when private; examples use invented data
```

Each script prints its result with seed, n and interval, and exits non-zero when its own validation fails.

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (route A, executed here)"
simple-statistics: "8.0.0 (2026-10-28, ISC; Bun/npm route, cross-check of the templates)"
python: "3.9.6 stdlib: statistics (fmean, stdev, NormalDist), random (route B, executed here)"
statsmodels: "0.15.0 (PyPI; optional uv tier, needs Python >=3.10, not executed here)"
numpy: "2.5.5 (optional uv tier, needs Python >=3.12, not executed here)"
scipy: "1.18.1 (optional uv tier, needs Python >=3.12, not executed here)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Inference** | [inference.md](references/inference.md) | intervals, tests, assumptions, multiple comparisons |
| **Regression** | [regression.md](references/regression.md) | OLS, residual diagnostics, GLM limits |
| **Resampling** | [resampling.md](references/resampling.md) | bootstrap, permutation, block resampling |
| **Bayesian** | [bayesian.md](references/bayesian.md) | conjugate and grid posteriors |
| **Power** | [power-sample-size.md](references/power-sample-size.md) | sample size, simulated power |
| **Time series** | [time-series.md](references/time-series.md) | structure, Holt-Winters, ARIMA |
| **Forecast evaluation** | [forecast-evaluation.md](references/forecast-evaluation.md) | backtest protocol, MASE, leakage |
| **uv tier** | [uv-tier.md](references/uv-tier.md) | statsmodels snippets, not executed here |

### Templates

| Template | When to Use |
|----------|-------------|
| [resample-inference.md](references/templates/resample-inference.md) | Bootstrap interval, permutation test, Cohen d, coverage check (Bun) |
| [stdlib-inference.md](references/templates/stdlib-inference.md) | Normal and Wilson intervals, bootstrap, coverage check (python3 stdlib) |
| [forecast-backtest.md](references/templates/forecast-backtest.md) | Rolling-origin backtest of Holt-Winters against baselines (Bun) |

---

## Quick Reference

```bash
command -v bun python3 uv                                # route detection, never install what is missing
bun add simple-statistics && bun run resample-inference.ts
python3 -I stdlib_inference.py                           # stdlib only, Python 3.9+
bun run forecast-backtest.ts                             # no dependency
```

---

## Best Practices

### DO
- Report estimate, interval, effect size, n and seed together
- Simulate the whole procedure on known truth before trusting it on real data
- Backtest on time-ordered splits and show the baselines in the same table
- Name the MASE scaling lag and the number of origins

### DON'T
- Report a p-value without an effect size, or run many tests without counting them
- Shuffle time-ordered data or tune on the test origins
- Read an R-squared or a coefficient without looking at the residuals
- Quote a number from the uv tier that was not executed

---

## Related skills

- science-numerics
- science-compute-verify
- science-differential-testing
- science-signals-sensors
- science-optimization-solvers
- $marketing-expert:marketing-measurement
- $typescript-expert:ts-runtime-bun
