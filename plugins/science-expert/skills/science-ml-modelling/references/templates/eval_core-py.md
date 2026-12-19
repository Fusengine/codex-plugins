---
name: eval_core-py
description: Python standard-library twin of eval-core.ts - the same mulberry32 draws, Box-Muller, stable sigmoid, shuffle, average precision and metric bootstrap, so Bun and Python results can be compared number by number
keywords: python stdlib, mulberry32, average precision, bootstrap, differential test
---

# Template: Evaluation Core (python3 standard library)

## Usage

Save as `eval_core.py` next to [classify_honest-py.md](classify_honest-py.md). Python 3.9 or later, no package. It reproduces [eval-core-ts.md](eval-core-ts.md) draw for draw: `mulberry32` emulates JavaScript's 32-bit integer arithmetic with masks, and every function keeps the TypeScript evaluation order, so the same seed gives the same data, split and scores in both runtimes. Measured: the classifier's ten output fields agree to 0.0 (bit for bit) between Bun 1.4.5 and python3 3.9.6.

Why a second language: a bug in the shared idea (a wrong metric definition) survives a re-run in the same language; an independent port catches the implementation slips. Method: [differential.md](../../../science-differential-testing/references/differential.md).

---

## `eval_core.py`

```python
# eval_core.py - shared by classify_honest.py (Python 3.9+, standard library only)
# Same draws and same metric as eval-core.ts, so the Bun and Python runs can be compared number by number.
import math
import sys
from typing import Callable, List, NoReturn, Sequence, TypeVar

MASK = 0xFFFFFFFF
T = TypeVar("T")
Stream = Callable[[], float]


def mulberry32(seed: int) -> Stream:
    """Seeded PRNG identical to the TypeScript mulberry32 (32-bit arithmetic emulated with masks)."""
    state = [seed & MASK]

    def u() -> float:
        state[0] = (state[0] + 0x6D2B79F5) & MASK
        t = state[0]
        t = ((t ^ (t >> 15)) * (t | 1)) & MASK
        t = (t ^ ((t + (((t ^ (t >> 7)) * (t | 61)) & MASK)) & MASK)) & MASK
        return ((t ^ (t >> 14)) & MASK) / 4294967296
    return u


def gauss(u: Stream) -> float:
    """Standard normal draw (Box-Muller), same evaluation order as the TypeScript version."""
    return math.sqrt(-2 * math.log(1 - u())) * math.cos(2 * math.pi * u())


def sigmoid(z: float) -> float:
    """Stable logistic function: never evaluates exp of a large positive number."""
    return 1 / (1 + math.exp(-z)) if z >= 0 else math.exp(z) / (1 + math.exp(z))


def shuffle(xs: Sequence[T], u: Stream) -> List[T]:
    """Fisher-Yates shuffle with the given stream; returns a new list."""
    a = list(xs)
    for i in range(len(a) - 1, 0, -1):
        j = math.floor(u() * (i + 1))
        a[i], a[j] = a[j], a[i]
    return a


def average_precision(y: List[int], s: List[float]) -> float:
    """Average precision, not interpolated; tied scores form one threshold."""
    idx = sorted(range(len(y)), key=lambda i: -s[i])
    positives = sum(y)
    tp = fp = 0
    recall = ap = 0.0
    for k, i in enumerate(idx):
        if y[i] == 1:
            tp += 1
        else:
            fp += 1
        if k + 1 < len(idx) and s[idx[k + 1]] == s[i]:
            continue
        ap += (tp / positives - recall) * (tp / (tp + fp))
        recall = tp / positives
    return ap


def bootstrap_ci(y: List[int], s: List[float], metric: Callable[[List[int], List[float]], float],
                 u: Stream, resamples: int = 2000) -> List[float]:
    """Percentile bootstrap of a row-level metric (method owned by science-statistics-forecasting)."""
    stats = []
    for _ in range(resamples):
        pick = [math.floor(u() * len(y)) for _ in y]
        stats.append(metric([y[i] for i in pick], [s[i] for i in pick]))
    stats.sort()
    return [stats[math.floor(0.025 * resamples)], stats[math.ceil(0.975 * resamples) - 1]]


def fail(msg: str) -> NoReturn:
    """Print the failed check and exit 1."""
    print("FAIL: " + msg)
    sys.exit(1)
```

Limits: `math.log`, `math.exp` and `math.cos` come from the platform C library in Python and from the engine in Bun; they agreed bit for bit on macOS here, but another platform may differ in the last bit. That is why the differential tolerance is 1e-9, not 0.
