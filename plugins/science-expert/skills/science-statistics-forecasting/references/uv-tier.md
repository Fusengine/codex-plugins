---
name: uv-tier
description: Optional uv tier for statistics and forecasting - statsmodels ETS and ARIMA snippets, never executed here, never a prerequisite
when-to-use: uv is already installed and a model needs statsmodels (ARIMA, ETS with estimated initial states, regression tables)
---

# Optional uv Tier (statistics and forecasting)

Verified: 2026-12-17 | Sources: PyPI JSON (statsmodels 0.15.0 requires Python >=3.10; numpy 2.5.5 and scipy 1.18.1 require >=3.12); statsmodels docs https://www.statsmodels.org/stable/generated/statsmodels.tsa.exponential_smoothing.ets.ETSModel.html and https://www.statsmodels.org/stable/generated/statsmodels.tsa.arima.model.ARIMAResults.get_forecast.html; uv scripts https://docs.astral.sh/uv/guides/scripts/.

## Rules

Generic uv rules (inline metadata, exact pins, `exclude-newer`, lock file, commands) are owned by [uv-pep723.md](../../science-compute-verify/references/uv-pep723.md); this page adds only the statistics libraries.

1. Detect: `command -v uv`. Absent: use the Bun or stdlib route, or report `not verified - needs uv for statsmodels`. Never install uv.
2. System `python3` here is 3.9, too old for statsmodels 0.15.0 (Python >=3.10) and for numpy and scipy (>=3.12); declare `requires-python = ">=3.12"` and let uv supply the interpreter.
3. Everything below is **not executed here (no uv)**. Run it first; compare with the Bun template on the same series; only then quote numbers.

## ETS forecast (statsmodels)

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["statsmodels", "numpy"]
# ///
# not executed: requires uv
import numpy as np
from statsmodels.tsa.exponential_smoothing.ets import ETSModel

t = np.arange(96)
y = 100 + 0.8 * t + 15 * np.sin(2 * np.pi * t / 12)  # noiseless known-answer series
fit = ETSModel(y[:84], error="add", trend="add", seasonal="add", seasonal_periods=12).fit(disp=False)
print(np.max(np.abs(fit.forecast(12) - y[84:])))  # expect a value near rounding level
```

`ETSModel(endog, error, trend, damped_trend, seasonal, seasonal_periods, initialization_method='estimated', ...)` estimates the initial states, which the Bun template fixes from the first two seasons.

## ARIMA forecast with an interval (statsmodels)

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["statsmodels", "numpy"]
# ///
# not executed: requires uv
import numpy as np
from statsmodels.tsa.arima.model import ARIMA

rng = np.random.default_rng(42)
y = np.cumsum(rng.normal(size=200))  # random walk: ARIMA(0, 1, 0) is the right model
res = ARIMA(y, order=(0, 1, 0)).fit()
print(res.get_forecast(steps=12).summary_frame(alpha=0.2).head(3))  # mean and 80% interval
```

`get_forecast(steps)` returns forecasts and prediction intervals. Check the interval coverage by backtest, as in [forecast-evaluation.md](forecast-evaluation.md); do not trust the nominal level.
