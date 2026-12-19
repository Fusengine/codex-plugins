---
name: uv-tier
description: Optional uv tier for anomaly detection - scikit-learn IsolationForest differential against the Bun template, never executed here, never a prerequisite
when-to-use: uv is already installed and the Bun isolation forest must be cross-checked against scikit-learn, or a scikit-learn detector is required
---

# Optional uv Tier (anomaly detection)

Verified: 2026-12-17 | Sources: PyPI JSON (scikit-learn 1.10.0 and numpy 2.5.5 require Python >=3.12; pyod 3.6.10 requires >=3.9 but depends on numpy and scikit-learn), via the research report of 2026-12-17; scikit-learn `IsolationForest` signature `IsolationForest(*, n_estimators=100, max_samples='auto', contamination='auto', max_features=1.0, bootstrap=False, n_jobs=None, random_state=None, verbose=0, warm_start=False)` and `score_samples` ("opposite of the anomaly score defined in the original paper") from https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html and https://github.com/scikit-learn/scikit-learn/blob/main/sklearn/ensemble/_iforest.py.

## Rules

Generic uv rules (inline metadata, exact pins, lock file) are owned by [uv-pep723.md](../../science-compute-verify/references/uv-pep723.md). This page adds only the detection libraries.

1. Detect: `command -v uv`. Absent: the Bun template is the result, and the differential is reported as `not verified - needs uv for scikit-learn`. Never install uv.
2. The system `python3` here is 3.9, too old for scikit-learn 1.10.0 and numpy 2.5.5 (>=3.12). Declare `requires-python = ">=3.12"` and let uv supply the interpreter.
3. Everything below is **not executed here (no uv)**.

## Differential: Bun isolation forest vs scikit-learn

`bun run iforest.ts` ([isolation-forest-ts.md](templates/isolation-forest-ts.md)) writes `iforest-scores.json` (rows and scores). The two forests use different random draws, so compare rankings, not values. Expect a high rank correlation and the same planted outliers on top. Choose the acceptance threshold before running it, not after.

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["scikit-learn==1.10.0", "numpy"]
# ///
# not executed: requires uv
import json
import numpy as np
from sklearn.ensemble import IsolationForest

d = json.load(open("iforest-scores.json"))
X, ours = np.array(d["data"]), np.array(d["scores"])
theirs = -IsolationForest(n_estimators=100, max_samples=256, random_state=0).fit(X).score_samples(X)  # negate: higher = more abnormal


def ranks(v):
    r = np.empty(len(v))
    r[np.argsort(v)] = np.arange(len(v))
    return r


rho = np.corrcoef(ranks(ours), ranks(theirs))[0, 1]  # Spearman = Pearson on ranks (no ties expected)
top_ours, top_theirs = set(np.argsort(-ours)[:6]), set(np.argsort(-theirs)[:6])
print(f"spearman {rho:.3f}, shared top-6 {len(top_ours & top_theirs)}/6")
assert rho > 0.9 and len(top_ours & top_theirs) >= 5, "Bun and scikit-learn isolation forests disagree"
```

Report the result as two provenance lines (Bun and uv), or `not verified - needs uv for scikit-learn` when uv is absent, which is the case on the machine where this skill was written.

## Other libraries (not used)

- pyod 3.6.10 is a library of outlier detectors (its detector list was not checked here). Useful for exploring; every detector chosen from it still needs the evaluation of [evaluation.md](evaluation.md) and a Bun or stdlib reference before it ships.
- statsmodels STL decomposition for seasonal baselines: see the uv tier of science-statistics-forecasting.
