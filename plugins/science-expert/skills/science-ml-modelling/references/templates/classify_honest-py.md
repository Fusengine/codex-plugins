---
name: classify_honest-py
description: Python standard-library port of classify-honest.ts - same data, group and time split, sealed hash, logistic model, tuning, permutation control and test scoring - compared field by field with the Bun output to 1e-9
keywords: python stdlib, logistic regression, differential test, sealed test set, cross-runtime proof
---

# Template: Honest Classification, Python Port (python3 standard library)

## Usage

The second, independent route for [classify-honest-ts.md](classify-honest-ts.md): Python 3.9 or later, standard library only, with [eval_core.py](eval_core-py.md) beside it. It rebuilds the same table from the same seed, repeats split, fit, tuning, permutation control and the single test scoring, then reads `classify-honest.out.json` written by the Bun run and fails if any of the ten fields (sealed hash, lambda, weights, intercept, validation AP, permutation mean, test AP, interval, baseline, Brier) differs by more than 1e-9.

```bash
bun run classify-honest.ts          # writes classify-honest.out.json
python3 -I classify_honest.py       # recomputes and compares; exit 1 on any difference
```

`-I` keeps user site-packages and the environment out, and also leaves the script folder off `sys.path`; the script adds its own folder back explicitly so `eval_core.py` is found and nothing else is.

---

## `classify_honest.py`

```python
# classify_honest.py - run: python3 -I classify_honest.py   (Python 3.9+, stdlib only; eval_core.py beside it)
# Port of classify-honest.ts: same generator, split, model and metrics. Needs classify-honest.out.json from
# the Bun run in the same folder: every number must agree to 1e-9 (differential test), else exit 1.
import hashlib
import json
import math
import os
import sys
from typing import Callable, Dict, List, Tuple

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # -I leaves the script folder off sys.path
from eval_core import Stream, average_precision, bootstrap_ci, fail, gauss, mulberry32, shuffle, sigmoid  # noqa: E402

SEED = 2026
Row = Dict[str, object]


def make_data(u: Stream, users: int) -> List[Row]:
    """6 monthly rows per fictional user; same draws, in the same order, as makeData in TypeScript."""
    rows: List[Row] = []
    for user in range(users):
        propensity = gauss(u)
        basic = 1 if u() < 0.5 else 0
        start = math.floor(u() * 36)
        for month in range(1, 7):
            tickets = max(0.0, 1 + 0.8 * propensity + gauss(u))
            logins = max(0.0, 12 - 3 * propensity + 3 * gauss(u))
            tenure = start + month
            z = -1.2 + 0.9 * tickets - 0.15 * logins - 0.04 * tenure + 0.6 * basic
            rows.append({"user": user, "month": month, "x": [tickets, logins, tenure, basic], "y": 1 if u() < sigmoid(z) else 0})
    return rows


def group_time_split(rows: List[Row], u: Stream, users: int) -> Tuple[List[Row], List[Row], List[Row]]:
    """Users 60/20/20; train months 1-4, validation month 5, test month 6."""
    order = shuffle(range(users), u)
    part = {user: (0 if k < 0.6 * users else 1 if k < 0.8 * users else 2) for k, user in enumerate(order)}
    pick: Callable[[int, Callable[[int], bool]], List[Row]] = lambda p, keep: [r for r in rows if part[r["user"]] == p and keep(r["month"])]
    return pick(0, lambda m: m <= 4), pick(1, lambda m: m == 5), pick(2, lambda m: m == 6)


def row_hash(rows: List[Row]) -> str:
    """SHA-256 of the same canonical text as rowHash in TypeScript."""
    text = "".join("%d,%d,%s,%d\n" % (r["user"], r["month"], ",".join("%.6f" % v for v in r["x"]), r["y"]) for r in rows)
    return hashlib.sha256(text.encode()).hexdigest()


def fit_logistic(rows: List[Row], lam: float, steps: int = 200, rate: float = 1.0) -> Dict[str, object]:
    """Full-batch gradient descent with L2; scaling fitted on these (training) rows only."""
    d, n = len(rows[0]["x"]), len(rows)
    mean = [sum(r["x"][j] for r in rows) / n for j in range(d)]
    sd = [math.sqrt(sum((r["x"][j] - mean[j]) ** 2 for r in rows) / n) or 1.0 for j in range(d)]
    z = [[(v - mean[j]) / sd[j] for j, v in enumerate(r["x"])] for r in rows]
    w, b = [0.0] * d, 0.0
    for _ in range(steps):
        gw = [lam * wj for wj in w]
        gb = 0.0
        for i in range(n):
            t = b
            for j in range(d):
                t += w[j] * z[i][j]
            e = sigmoid(t) - rows[i]["y"]
            gb += e / n
            for j in range(d):
                gw[j] += (e * z[i][j]) / n
        w = [w[j] - rate * gw[j] for j in range(d)]
        b -= rate * gb
    return {"mean": mean, "sd": sd, "w": w, "b": b}


def predict(m: Dict[str, object], rows: List[Row]) -> List[float]:
    """Probabilities with the training mean and sd, summed in the TypeScript order."""
    out = []
    for r in rows:
        t = m["b"]
        for j, v in enumerate(r["x"]):
            t += (m["w"][j] * (v - m["mean"][j])) / m["sd"][j]
        out.append(sigmoid(t))
    return out


def ys(rows: List[Row]) -> List[int]:
    """Labels of the rows."""
    return [r["y"] for r in rows]


train, val, test = group_time_split(make_data(mulberry32(SEED), 1000), mulberry32(SEED + 2), 1000)
sealed = row_hash(test)
best = None
for lam in [0, 0.01, 0.1, 1]:
    model = fit_logistic(train, lam)
    ap = average_precision(ys(val), predict(model, val))
    if best is None or ap > best[1]:
        best = (lam, ap, model)
pu, val_scores = mulberry32(SEED + 4), predict(best[2], val)
null_mean = sum(average_precision(shuffle(ys(val), pu), val_scores) for _ in range(200)) / 200
if row_hash(test) != sealed:
    fail("test set changed after sealing")
scores = predict(best[2], test)
base = sum(ys(test)) / len(test)
got = {"sealed": sealed, "lambda": best[0], "w": best[2]["w"], "b": best[2]["b"], "valAp": best[1], "nullMean": null_mean,
       "testAp": average_precision(ys(test), scores), "base": base,
       "ci": bootstrap_ci(ys(test), scores, average_precision, mulberry32(SEED + 3)),
       "brier": sum((p - r["y"]) ** 2 for p, r in zip(scores, test)) / len(test)}
print("python3 %s: test PR-AUC %.4f, 95%% CI [%.4f, %.4f], baseline %.4f, sealed %s" % (
    sys.version.split()[0], got["testAp"], got["ci"][0], got["ci"][1], base, sealed[:16]))
if not os.path.exists("classify-honest.out.json"):
    fail("no Bun output: run bun run classify-honest.ts in this folder first, the differential needs it")
with open("classify-honest.out.json") as f:
    bun = json.load(f)
worst = 0.0
for key, value in got.items():
    if isinstance(value, str):
        if value != bun[key]:
            fail("differential: %s differs" % key)
        continue
    pairs = zip(value, bun[key]) if isinstance(value, list) else [(value, bun[key])]
    worst = max([worst] + [abs(a - b) for a, b in pairs])
print("differential vs Bun: max abs difference %.3e over %d fields" % (worst, len(got)))
if worst > 1e-9:
    fail("differential above 1e-9")
print("classify_honest: OK (seed %d)" % SEED)
```

---

## Output (python3 3.9.6, seed 2026, executed 2026-12-17)

```text
python3 3.9.6: test PR-AUC 0.4892, 95% CI [0.3103, 0.6869], baseline 0.1250, sealed 24a44641c14fb598
differential vs Bun: max abs difference 0.000e+00 over 10 fields
classify_honest: OK (seed 2026)
```

Negative control of the differential itself: with `base` changed from `0.125` to `0.12500001` in a copy of `classify-honest.out.json`, the run prints `max abs difference 1.000e-08` then `FAIL: differential above 1e-9`, exit 1. Run time about 2 s here, against 0.2 s for Bun: the pure-Python gradient loop is the cost, which is why Bun is the first route.
