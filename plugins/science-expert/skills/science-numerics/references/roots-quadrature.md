---
name: roots-quadrature
description: Root finding (bracketing versus Newton) and numerical integration (adaptive Simpson, singularities, infinite ranges), with proven TypeScript routines
when-to-use: Solving f(x)=0, computing a definite integral, choosing a method and a stopping rule
---

# Roots and Quadrature

Verified: 2026-12-17 | Sources: measured by [numerics-methods.md](templates/numerics-methods.md); scipy `brentq` and `quad` (Context7 `/scipy/scipy`; https://docs.scipy.org/doc/scipy/reference/generated/scipy.integrate.quad.html, defaults epsabs = epsrel = 1.49e-08, limit = 50).

## Root finding

| Method | Needs | Behaviour | Measured on x^2 - 2 |
|--------|-------|-----------|---------------------|
| Bisection | sign change on [a, b] | always converges, one bit per step | 41 steps for 1e-12 |
| Newton | derivative, good start | quadratic convergence near a simple root, can diverge | 6 steps to 1e-14 |
| Brent (`scipy.optimize.brentq`, optional tier) | sign change | bracketing safety with faster convergence | not executed: requires uv |

Rules:
1. **Bracket first.** Check `f(a) * f(b) < 0` and fail loudly otherwise; both templates do.
2. **Cap iterations** and raise instead of returning a non-root (Newton in the template stops at 50).
3. **Verify the answer**: evaluate `f(root)` and compare the root with a known value or a second method. Bisection and Newton agreeing to 1e-11 on sqrt(2) is the proof.
4. **Multiple roots** (f and f' both zero) converge only linearly with Newton and lose accuracy: a root of multiplicity m is accurate to about `eps^(1/m)`.
5. **Systems** need the Jacobian and a linear solve per step ([linear-algebra.md](linear-algebra.md)); damp the step when the residual grows.

## Quadrature

- **Adaptive Simpson** (template): splits the interval where the 15-factor error estimate is too large. Measured: integral of sin over [0, pi] = 1.9999999999999991 with 473 calls, exact value 2.
- **Smooth integrand, wide range**: higher-order Gauss rules need fewer calls; verify against a second method.
- **Endpoint singularities** (1/sqrt(x)): substitute (x = t^2) to remove them; adaptive rules otherwise burn the depth limit.
- **Infinite ranges**: map to a finite interval or use a library routine (`scipy.integrate.quad` accepts infinite limits, optional tier).
- **Oscillatory integrands**: split at the zeros, or use a method built for it; plain adaptive Simpson needs many calls.
- **Discontinuities**: split at the known jump points; never let one panel straddle them.

## Stopping rule

Stop on an error estimate against `atol + rtol * |value|` ([tolerances.md](tolerances.md)), not on a fixed number of points. Report value, estimate of the error and the call count; a result without the error estimate is not a numerical result.

## Cross-check recipe

Integrate with two independent methods, or with one method at two tolerances; the difference is an honest error bar. For a known integral (sin over [0, pi] = 2, exp(-x^2) over the real line = sqrt(pi)) assert the exact value.
