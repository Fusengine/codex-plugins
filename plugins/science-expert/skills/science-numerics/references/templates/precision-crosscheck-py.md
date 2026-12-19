---
name: precision-crosscheck-py
description: Standard-library Python 3.9 script that checks float64 sums and a cancellation case against exact Fraction and Decimal references
keywords: math.fsum, fractions, decimal, ulp, python stdlib
---

# Template: Precision Cross-Check (Python standard library)

## Usage

Needs only `python3` 3.9 or later, no install. `Fraction(float)` is the exact value of a stored float64, so the reference is exact, not approximate. Run with `python3 -I precision_crosscheck.py` (isolated mode: no stray modules picked up from the current folder).

`math.ulp` exists since Python 3.9. `math.fsum` returns a correctly rounded sum (Python 3.9 docs: https://docs.python.org/3.9/library/math.html, Verified: 2026-12-17).

---

## `precision_crosscheck.py`

```python
"""precision_crosscheck.py - run: python3 -I precision_crosscheck.py

Standard library only (Python 3.9+): float64 against exact Fraction and 60-digit Decimal.
"""
import math
from decimal import Decimal, getcontext
from fractions import Fraction

getcontext().prec = 60


def ulps(got: float, ref: Fraction) -> float:
    """Error of a float against an exact rational reference, in ulps of the reference."""
    return float(abs(Fraction(got) - ref) / Fraction(math.ulp(float(ref))))


# 1. Summation of a million 0.1 literals. The exact sum of the float values is a Fraction.
tenths = [0.1] * 1_000_000
exact = sum(Fraction(x) for x in tenths)  # exact sum of the stored float64 values
naive = sum(tenths)
print(f"naive    {naive!r:<24} error {ulps(naive, exact):.3g} ulp")
print(f"fsum     {math.fsum(tenths)!r:<24} error {ulps(math.fsum(tenths), exact):.3g} ulp")
assert ulps(math.fsum(tenths), exact) <= 0.5, "fsum is correctly rounded: at most half an ulp"
assert math.fsum([1e16, 1.0, -1e16, 1.0]) == 2.0 and sum([1e16, 1.0, -1e16, 1.0]) != 2.0

# 2. Cancellation: (1 - cos x) / x^2 -> 1/2. Decimal has no cos, so use the series 1 - cos x = x^2/2 - x^4/24 + ...
x = 1e-8
dx = Decimal(x)
ref = (dx**2 / 2 - dx**4 / 24 + dx**6 / 720) / dx**2  # series terms beyond x^6 are below 1e-60
naive_c = (1 - math.cos(x)) / (x * x)
stable_c = 2 * math.sin(x / 2) ** 2 / (x * x)
print(f"reference {float(ref)!r}; naive {naive_c!r}; stable {stable_c!r}")
assert abs(stable_c - float(ref)) <= 4 * math.ulp(0.5), "stable form lost accuracy"
assert abs(naive_c - float(ref)) > 0.1, "expected the naive form to lose all digits"
print("precision_crosscheck: OK")
```

---

## Output (python3 3.9.6, executed 2026-12-17)

```text
naive    100000.00000133288       error 9.16e+04 ulp
fsum     100000.0                 error 0.381 ulp
reference 0.5; naive 0.0; stable 0.5
precision_crosscheck: OK
```

`fsum` lands within half an ulp of the exact sum of the stored floats (0.381 ulp here); the naive loop is off by about 9.2e4 ulps. Compare with the TypeScript run: its reference is the decimal 0.1, this one is the stored binary 0.1, and the naive error is the same to three digits.
