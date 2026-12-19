---
name: conditioning-stability
description: Condition numbers, forward and backward error, stable versus unstable formulas, and how to tell which one hurts a result
when-to-use: A result is accurate on easy inputs and wrong on others, a solve with a tiny residual gives a bad answer, choosing between two algebraically equal formulas
---

# Conditioning and Stability

Verified: 2026-12-17 | Sources: measured by [linear-solve-check.md](templates/linear-solve-check.md) and [precision-crosscheck.md](templates/precision-crosscheck.md); numpy norm options https://numpy.org/doc/stable/reference/generated/numpy.linalg.cond.html.

## Two different questions

- **Conditioning** is a property of the problem: how much the exact answer moves when the input moves a little. Measured by the condition number.
- **Stability** is a property of the algorithm: whether it returns the exact answer of a slightly perturbed problem (backward stable).

Rule of thumb: forward error is about `condition number * backward error`. A backward-stable algorithm on an ill-conditioned problem still returns a poor answer, and no algorithm can fix that; a better formulation or more precision can.

## The condition number of a linear system

`cond(A) = |A| * |A^-1|` in a chosen norm. With float64 you lose about `log10(cond)` of the 16 digits. Measured on Hilbert matrices, solving `H x = H * ones` (exact answer: all ones):

| n | cond1 | residual | error |
|---|-------|----------|-------|
| 4 | 2.84e4 | 1.1e-16 | 6.1e-13 |
| 8 | 3.39e10 | 4.4e-16 | 4.2e-7 |
| 12 | 3.83e16 | 8.9e-16 | 3.6e-1 |

The residual stays at rounding level while the error grows with cond: **never accept a solve on its residual alone**. Report cond next to every solve; when `cond * 2.2e-16` approaches the tolerance you need, stop and change method or precision.

## Which condition number

`numpy.linalg.cond(x, p)` offers 1, 2, inf, Frobenius and others; the 2-norm uses the SVD and is the usual choice, the 1-norm is cheaper to estimate. Different norms differ by at most a factor of the dimension, so any is fine for deciding "about 1e4 or about 1e16". State which one you report.

## Stable and unstable formulas

| Task | Unstable | Stable |
|------|----------|--------|
| `(1 - cos x) / x^2`, small x | direct | `2 sin^2(x/2) / x^2` |
| roots of `ax^2 + bx + c` | `(-b +- sqrt(d)) / 2a` when `b^2 >> 4ac` | compute the larger-magnitude root, get the other as `c / (a * root)` |
| variance | `E[x^2] - E[x]^2` | two-pass or Welford's online update |
| least squares | normal equations (squares the condition number) | QR or SVD |
| `log(1 + x)`, `exp(x) - 1`, small x | direct | `Math.log1p`, `Math.expm1` |

## Procedure

1. Compute the result at working precision and at a higher precision (decimal.js or `Fraction`); if they agree to the tolerance, done.
2. If they disagree, perturb the input by a few ulps: a large output change means ill-conditioning (a problem property); a stable output change means the algorithm lost accuracy (rewrite it).
3. Report the digits you can stand behind: `digits ~ 16 - log10(cond)`.
