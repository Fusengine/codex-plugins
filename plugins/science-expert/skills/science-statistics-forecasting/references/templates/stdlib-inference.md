---
name: stdlib-inference
description: Standard-library Python 3.9 script for descriptive statistics, a normal-theory interval, a Wilson proportion interval and a seeded bootstrap, validated by simulation
keywords: statistics, NormalDist, wilson interval, bootstrap, python stdlib
---

# Template: Inference with the Python Standard Library

## Usage

No install, Python 3.9+. `statistics.fmean`, `stdev`, `median` and `NormalDist` exist in 3.9; `statistics.correlation` and `linear_regression` do not (3.10+, checked on python3 3.9.6), so regression in this route uses the closed form in [regression.md](../regression.md). Run with `python3 -I stdlib_inference.py`. Python docs: https://docs.python.org/3.9/library/statistics.html (Verified: 2026-12-17).

---

## `stdlib_inference.py`

```python
"""stdlib_inference.py - run: python3 -I stdlib_inference.py

Standard library only (Python 3.9+): descriptive statistics, a normal-theory interval, a Wilson
interval for a proportion and a seeded bootstrap, checked by simulation and against known answers.
"""
import math
import random
import statistics as st
from statistics import NormalDist

Z95 = NormalDist().inv_cdf(0.975)
assert abs(Z95 - 1.959963984540054) < 1e-12, "z for 95% two-sided"


def mean_ci(xs, z=Z95):
    """Normal-approximation interval for the mean (use a t quantile instead when n < 30)."""
    m, half = st.fmean(xs), z * st.stdev(xs) / math.sqrt(len(xs))
    return m - half, m + half


def wilson(successes, n, z=Z95):
    """Wilson score interval for a proportion: stays inside [0, 1], far better than p +- z*se at small n."""
    p = successes / n
    centre = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return centre - half, centre + half


def bootstrap_ci(xs, rng, resamples=2000, level=0.95):
    """Percentile bootstrap interval for the mean with a caller-supplied seeded generator."""
    means = sorted(st.fmean(rng.choices(xs, k=len(xs))) for _ in range(resamples))
    return means[int((1 - level) / 2 * resamples)], means[int((1 + level) / 2 * resamples) - 1]


# Known answers: statistics on 1..10 (sample sd = sqrt(55/6)), Wilson interval for 8 of 10 (value pinned as a regression check, 0.4902..0.9433).
xs = list(range(1, 11))
assert st.fmean(xs) == 5.5 and st.median(xs) == 5.5
assert abs(st.stdev(xs) - math.sqrt(55 / 6)) < 1e-15
lo, hi = wilson(8, 10)
print(f"wilson 8/10: [{lo:.4f}, {hi:.4f}]")
assert abs(lo - 0.4902) < 5e-4 and abs(hi - 0.9433) < 5e-4

# Coverage by simulation: true mean 10, n = 30, 400 experiments, fixed seed.
rng = random.Random(2026)
nd = NormalDist(10, 2)
cov_normal = cov_boot = 0
for _ in range(400):
    sample = [nd.inv_cdf(rng.random()) for _ in range(30)]
    a, b = mean_ci(sample)
    cov_normal += a <= 10 <= b
    a, b = bootstrap_ci(sample, rng, 1000)
    cov_boot += a <= 10 <= b
print(f"coverage of the true mean over 400 experiments: normal {cov_normal}/400, bootstrap {cov_boot}/400")
assert 0.91 <= cov_normal / 400 <= 0.99 and 0.90 <= cov_boot / 400 <= 0.99
print("stdlib_inference: OK")
```

---

## Output (python3 3.9.6, executed 2026-12-17)

```text
wilson 8/10: [0.4902, 0.9433]
coverage of the true mean over 400 experiments: normal 377/400, bootstrap 380/400
stdlib_inference: OK
```

The normal-theory interval covered 377 of 400 times (94.3%) and the bootstrap 380 (95.0%) on this seed: counts vary with the seed, so the check accepts a band, not a point. The Wilson interval is preferred to `p +- z*se` for proportions because it stays inside [0, 1] and holds up at small n (https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval, Verified: 2026-12-17).
