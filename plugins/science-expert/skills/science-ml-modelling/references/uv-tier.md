---
name: uv-tier
description: Optional uv tier for modelling - scikit-learn Pipeline with group and time splits, average precision, sigmoid calibration of a frozen model, k-means and adjusted Rand index as an independent cross-check of the Bun templates; never executed here, never a prerequisite
when-to-use: uv is already installed and a hand implementation needs an independent cross-check, or a model only scikit-learn provides (forests, boosting, mixtures) is needed
keywords: uv, PEP 723, scikit-learn, Pipeline, GroupKFold, TimeSeriesSplit, CalibratedClassifierCV, FrozenEstimator, KMeans
priority: low
related: protocol.md, linear-models.md, clustering-segmentation.md
---

# Optional uv Tier (modelling)

**Load when:** `command -v uv` succeeds and a scikit-learn cross-check or model is wanted.

Verified: 2026-12-17 | Sources: PyPI JSON (scikit-learn 1.10.0 and numpy 2.5.5 require Python >=3.12); https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html (1.10: `alpha` replaces the deprecated `C`, `alpha = 1/C`), https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html, https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html, https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html, https://scikit-learn.org/stable/modules/generated/sklearn.frozen.FrozenEstimator.html, https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html, https://scikit-learn.org/stable/common_pitfalls.html.

---

## Rules

Generic uv rules (inline metadata, pins, lock, commands) are owned by [uv-pep723.md](../../science-compute-verify/references/uv-pep723.md); runtime choice by [runtime-detection.md](../../science-compute-verify/references/runtime-detection.md).

1. Detect `command -v uv`. Absent: use the Bun templates and the stdlib port, or report `not verified - needs uv for scikit-learn`. Never install uv.
2. The system `python3` here is 3.9, below scikit-learn 1.10.0 and numpy 2.5.5 (>=3.12): declare `requires-python = ">=3.12"`.
3. Everything below is **not executed here (no uv)**. Run it first, compare with the Bun template on the same data, then quote numbers.

## Cross-check of the classifier (Pipeline, group folds, average precision)

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["scikit-learn==1.10.0", "numpy"]
# ///
# not executed: requires uv. Export train/validation from classify-honest.ts as JSON first.
import json
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.model_selection import GroupKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

d = json.load(open("split.json"))  # {"Xtr", "ytr", "gtr", "Xva", "yva"} written by the Bun run
Xtr, ytr, gtr = np.array(d["Xtr"]), np.array(d["ytr"]), np.array(d["gtr"])
lam = 1.0  # the template's lambda; scikit-learn's alpha = lambda * n_train
model = make_pipeline(StandardScaler(), LogisticRegression(alpha=lam * len(ytr)))
for k, (tr, va) in enumerate(GroupKFold(n_splits=5).split(Xtr, ytr, groups=gtr)):
    fold = make_pipeline(StandardScaler(), LogisticRegression(alpha=lam * len(tr))).fit(Xtr[tr], ytr[tr])
    print(k, average_precision_score(ytr[va], fold.predict_proba(Xtr[va])[:, 1]))
model.fit(Xtr, ytr)
print("validation AP", average_precision_score(d["yva"], model.predict_proba(np.array(d["Xva"]))[:, 1]))
```

Expected, not verified: validation AP close to the template's value for the same lambda (the solvers differ, so look for agreement to about 1e-3, not 1e-9).

## Calibrating a fitted model on validation only

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["scikit-learn==1.10.0", "numpy"]
# ///
# not executed: requires uv
from sklearn.calibration import CalibratedClassifierCV
from sklearn.frozen import FrozenEstimator

def calibrate(fitted_model, X_val, y_val):
    """Sigmoid (Platt) calibration of an already fitted model; fitting and calibration data are disjoint."""
    return CalibratedClassifierCV(FrozenEstimator(fitted_model), method="sigmoid").fit(X_val, y_val)
```

## Cross-check of the segmentation

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["scikit-learn==1.10.0", "numpy"]
# ///
# not executed: requires uv
import json
import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score

d = json.load(open("rfm.json"))  # {"x": standardised rows, "labels": labels from segment-kmeans.ts}
X = np.array(d["x"])
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
print("ARI vs Bun labels", adjusted_rand_score(d["labels"], km.labels_), "silhouette", silhouette_score(X, km.labels_))
```

Expected, not verified: ARI 1.0 against the Bun labels on the planted data and a silhouette near 0.765.

## Time-ordered tuning

`TimeSeriesSplit(n_splits=5, gap=h)` gives expanding training windows with `h` samples dropped before each test fold (the label horizon); rows must be sorted by time and equally spaced for comparable folds. Combine with groups by hand (filter each fold's test users out of its training rows), since no built-in splitter does both.
