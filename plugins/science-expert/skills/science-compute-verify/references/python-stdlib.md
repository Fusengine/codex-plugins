---
name: python-stdlib
description: Computing with only the Python 3.9 standard library - which modules and functions exist on the macOS system interpreter, which newer ones do not, and how to run a script in isolated mode
when-to-use: Tier 2 computation, an independent second-language check, or exact decimal/rational work without any package
keywords: python3 3.9, decimal, fractions, math.fsum, statistics, graphlib, hmac.compare_digest, python3 -I
priority: high
related: runtime-detection.md, exact-arithmetic.md, provenance-format.md
---

# Python standard library scripts (3.9-safe)

**Load when:** tier 2 of `runtime-detection.md` is chosen, or a reference in a second language is wanted.

Verified: 2026-12-17 on Python 3.9.6 | Sources: https://docs.python.org/3.9/library/math.html, https://docs.python.org/3.9/library/statistics.html, https://docs.python.org/3.9/library/fractions.html, https://docs.python.org/3.9/library/decimal.html.

---

## Run mode

```bash
python3 -I script.py     # -I: isolated, ignores PYTHONPATH, user site-packages and the script directory
python3 -I --version     # record the interpreter in the proof
```

Write code that parses on 3.9: no `match` statement, no `X | Y` type unions (use `typing.Optional` / `Union`), no parenthesized context managers, no `zip(strict=True)`, no `int.bit_count()`.

## What exists on 3.9.6

Checked by an executed script on 2026-12-17 (`hasattr` probe), consistent with the 3.9 documentation:

| Module | Available | Not available on 3.9 |
|--------|-----------|----------------------|
| `math` | `fsum`, `isqrt`, `comb`, `perm`, `prod`, `dist`, `lcm`, `gcd`, `ulp`, `nextafter` | `sumprod`, `fma`, `cbrt`, `exp2` |
| `statistics` | `mean`, `fmean`, `median`, `stdev`, `variance`, `geometric_mean`, `quantiles`, `multimode`, `NormalDist` | `correlation`, `covariance`, `linear_regression` |
| `fractions`, `decimal` | all (`Fraction`, `Decimal`, contexts, rounding modes) | - |
| others | `random` (seedable), `secrets`, `hashlib`, `hmac.compare_digest`, `graphlib.TopologicalSorter`, `heapq`, `bisect`, `itertools`, `json`, `struct` | - |

For a missing function write the formula by hand and cross-check it on a case with a known answer, or move the figure to tier 1.

## Float traps

`sum([0.1] * 10)` is `0.9999999999999999` and `math.fsum([0.1] * 10)` is `1.0`: `fsum` tracks partial sums and returns the correctly rounded total of the inputs. `fsum` fixes the summation error, not the representation error of `0.1` itself; for decimal inputs use `Decimal`. Python prints the shortest string that round-trips a float; another runtime may print the same value differently, so exchange floats as strings.

```python
# stdlib39.py
import math
import sys
from decimal import Decimal, getcontext
from statistics import NormalDist, fmean

assert sys.version_info >= (3, 9)
assert sum([0.1] * 10) != 1.0 and math.fsum([0.1] * 10) == 1.0
assert math.isqrt(10**40) == 10**20 and math.comb(52, 5) == 2598960
assert not hasattr(math, "sumprod") or sys.version_info >= (3, 12)
assert getcontext().prec == 28  # decimal default; set it explicitly in real scripts
nd = NormalDist(mu=0.0, sigma=1.0)
assert abs(nd.cdf(1.959963984540054) - 0.975) < 1e-12
print("python", sys.version.split()[0], "| mean", fmean([1, 2, 3, 4]), "| C(52,5) =", math.comb(52, 5))
print("1/7 at 28 digits:", Decimal(1) / Decimal(7))
```

## Template

A complete script with cross-checks and provenance output: `templates/compute-script-py.md`.
