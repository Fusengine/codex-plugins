---
name: science-numerics
description: Use when floating-point results look wrong or must be trusted - rounding error, cancellation, compensated summation, conditioning, stable formulas, dense and sparse linear algebra (LU, QR, SVD, least squares, conjugate gradients), root finding, quadrature, ODE integration and stiffness, tolerance choice - proven with Bun + TypeScript (decimal.js as the high-precision reference) or the Python standard library, with numpy, scipy and mpmath only as an optional uv tier. Not for money arithmetic (science-accounting), physical model choice (science-physics-simulation) or optimization modelling (science-optimization-solvers).
---

<objective>
Covers every case where a float result must be trusted: measuring error in ulps,
fixing cancellation and summation, judging conditioning, solving linear systems (dense and
sparse) with residual and error checks, finding roots, integrating functions and ODEs, and
choosing tolerances from the specification. Each method ships with an executed proof against a
known answer or a higher-precision reference. This skill owns the linear-algebra reference of
the whole plugin. Not covered: money (science-accounting), physical modelling and 3D geometry
(science-physics-simulation), optimization modelling (science-optimization-solvers).
</objective>

# Numerics: Error, Linear Algebra, Roots, Quadrature, ODEs

## Agent Workflow (mandatory)

Before any numerical code, launch in parallel (single message, one `spawn_agent` call each; helpers only):

1. **explore-codebase** - find existing numeric code, tolerances, tests and the precision in use
2. **research-expert** - re-check library versions and routine behaviour at the official docs

Then confirm each library call with `mcp__context7__query-docs` (an MCP call, not a sub-agent). Detect the runtime first (`command -v bun python3 uv`) and follow science-compute-verify for the proof line. After writing files in a repo, run **sniper**.

---

## Overview

| Question | Route | Reference |
|----------|-------|-----------|
| Is this float result right? | recompute at 60 digits (decimal.js) or exactly (`Fraction`), report ulps | [floating-point.md](references/floating-point.md) |
| Why is a good-looking solve wrong? | condition number, error versus residual | [conditioning-stability.md](references/conditioning-stability.md) |
| Solve `Ax = b`, least squares | LU / Cholesky / QR / SVD by matrix type | [linear-algebra.md](references/linear-algebra.md) |
| Mostly-zero matrix | CSR, CG, Thomas | [sparse.md](references/sparse.md) |
| `f(x) = 0` or an integral | bracketing, Newton, adaptive Simpson | [roots-quadrature.md](references/roots-quadrature.md) |
| `y' = f(t, y)` | explicit or implicit, order test | [ode-integration.md](references/ode-integration.md) |
| What tolerance? | `atol + rtol * abs(want)` from the spec | [tolerances.md](references/tolerances.md) |
| Needs LAPACK, scipy solvers, mpmath | only if `uv` exists | [uv-tier.md](references/uv-tier.md) |

---

## Critical Rules

1. **Never `==` on computed floats.** Compare with absolute and relative tolerance, and use `!(error <= tol)` so NaN fails.
2. **A residual is not an error.** Report the condition number with every solve; a Hilbert system at n=12 has residual 8.9e-16 and error 0.36.
3. **Cross-check against higher precision or a known answer** before reporting a numeric result: decimal.js at 60 digits, `Fraction`, or a closed form.
4. **Rewrite before raising precision.** Cancellation is a formula problem: fix the algebra, then confirm numerically.
5. **Solve, never invert; least squares by QR/SVD, never the normal equations.**
6. **Prove an integrator by its order.** Halve the step; the error must fall by 2^p.
7. **Bun first, `python3` stdlib second, uv last and optional.** A result that needs numpy or scipy and has no uv is reported `not verified - needs uv for <library>`; never install uv or a package globally.
8. **Library names and versions come from the registry**, checked on the day; an unverified library is left out.

---

## Architecture

```
scratch/numerics/<topic>.ts     # Bun script: computation + reference + assertion + printed result
scratch/numerics/<topic>.py     # python3 stdlib script (3.9-safe), run with python3 -I
package.json                    # decimal.js pinned, only when a script needs it
```

A script prints its result and fails (non-zero exit) when the check fails; the proof line records runtime, command and output.

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (route A, executed here)"
decimal.js: "10.6.0 (2025-07-06, MIT; Bun/npm route, high-precision reference)"
ml-matrix: "6.15.1 (2026-10-19, MIT; optional Bun/npm decompositions, verify against the template before use)"
python: "3.9.6 stdlib: math (fsum, ulp), fractions, decimal (route B, executed here)"
numpy: "2.5.5 (2026-11-15; optional uv tier, needs Python >=3.12, not executed here)"
scipy: "1.18.1 (2026-08-21; optional uv tier, needs Python >=3.12, not executed here)"
mpmath: "1.4.1 (2026-03-15; optional uv tier, Python >=3.9, not executed here)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Floating point** | [floating-point.md](references/floating-point.md) | ulp, summation, cancellation, comparing floats |
| **Conditioning** | [conditioning-stability.md](references/conditioning-stability.md) | cond, forward/backward error, stable rewrites |
| **Linear algebra** | [linear-algebra.md](references/linear-algebra.md) | any matrix routine (shared by physics, signals, optimization, statistics) |
| **Sparse** | [sparse.md](references/sparse.md) | CSR, CG, tridiagonal |
| **Roots and quadrature** | [roots-quadrature.md](references/roots-quadrature.md) | f(x)=0, integrals |
| **ODEs** | [ode-integration.md](references/ode-integration.md) | stiffness, step control, order test |
| **Tolerances** | [tolerances.md](references/tolerances.md) | rtol/atol, assertions |
| **uv tier** | [uv-tier.md](references/uv-tier.md) | numpy/scipy/mpmath snippets, not executed here |

### Templates

| Template | When to Use |
|----------|-------------|
| [precision-crosscheck.md](references/templates/precision-crosscheck.md) | Float64 against 60-digit decimal.js, error in ulps (Bun) |
| [precision-crosscheck-py.md](references/templates/precision-crosscheck-py.md) | Same check with `fsum`, `Fraction`, `Decimal` (python3 stdlib) |
| [linear-solve-check.md](references/templates/linear-solve-check.md) | LU solve with cond, residual and error bound |
| [numerics-methods.md](references/templates/numerics-methods.md) | Bisection, Newton, adaptive Simpson, RK4 with order test |
| [sparse-cg.md](references/templates/sparse-cg.md) | CSR and conjugate gradients against an analytic answer |

---

## Quick Reference

```bash
command -v bun python3 uv                       # route detection, never install what is missing
bun add decimal.js && bun run precision-crosscheck.ts
python3 -I precision_crosscheck.py              # stdlib only, Python 3.9+
bun run linear-solve-check.ts && bun run numerics-methods.ts && bun run sparse-cg.ts
```

---

## Best Practices

### DO
- Report the error in ulps or as a relative error next to every numeric claim
- Build the right-hand side from a known `x_true` so the error can be measured
- Keep the tolerance in the proof line, with where it came from
- Re-run the proof after every change to the routine

### DON'T
- Loosen a tolerance to make a check pass; find the cause (conditioning, algorithm, bug)
- Treat a converged iteration as a correct answer without the residual and a second check
- Quote a number from the uv tier that was not executed
- Use `float` for money (science-accounting uses exact decimals)

---

## Related skills

- science-compute-verify
- science-differential-testing
- science-accounting
- science-physics-simulation
- science-optimization-solvers
- science-statistics-forecasting
- science-signals-sensors
- $typescript-expert:ts-runtime-bun
