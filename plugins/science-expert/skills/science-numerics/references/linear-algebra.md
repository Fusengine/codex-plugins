---
name: linear-algebra
description: Dense linear algebra for the whole science plugin - which decomposition for which matrix, solve versus invert, least squares, conditioning checks, Bun route and optional numpy/scipy tier
when-to-use: Solving Ax=b, least squares, eigenproblems, checking a solve, or when optimization, statistics, signals or physics need a matrix routine
---

# Linear Algebra

Verified: 2026-12-17 | Sources: measured by [linear-solve-check.md](templates/linear-solve-check.md); numpy.linalg.cond https://numpy.org/doc/stable/reference/generated/numpy.linalg.cond.html; scipy.linalg.lu_factor / lu_solve (Context7 `/scipy/scipy`, scipy/linalg/_decomp_lu.py). This file is the shared linear-algebra reference of the plugin: physics, signals, optimization and statistics skills point here.

## Choose by matrix, not by habit

| Matrix | Method | Why |
|--------|--------|-----|
| General square | LU with partial pivoting | O(n^3) once, cheap solves for many right-hand sides |
| Symmetric positive definite | Cholesky (or CG when sparse and large) | half the work, fails loudly when not SPD |
| Tall (more rows than columns), least squares | QR; SVD if rank-deficient | normal equations square the condition number |
| Rank-deficient or ill-conditioned | SVD, truncate small singular values | the only method that tells you the rank |
| Symmetric eigenproblem | symmetric eigensolver (real, sorted eigenvalues) | do not use the general routine on symmetric input |
| Tridiagonal / banded / sparse | specialised solver | see [sparse.md](sparse.md) |

## Rules that prevent most errors

1. **Solve, never invert.** `x = solve(A, b)`; an explicit inverse is slower and less accurate. The single exception is a small matrix when you need the inverse itself (the template inverts only to get the condition number).
2. **Report conditioning with the solve.** `cond1` is in the template; with the optional tier use `numpy.linalg.cond` (p = None gives the 2-norm via SVD). If `cond * 2.2e-16` is larger than your tolerance, the result is not trustworthy ([conditioning-stability.md](conditioning-stability.md)).
3. **Check the residual and the error separately.** Residual `|Ax - b|` is cheap; it is small even for bad answers (Hilbert n=12: residual 8.9e-16, error 0.36). Error needs a known answer: build `b = A * x_true`.
4. **Pivot.** LU without pivoting fails on a zero diagonal entry and loses accuracy on a small one. The template pivots and raises on singularity.
5. **Scale columns of very different magnitude** before judging rank or conditioning; a unit change alone can swing cond by orders of magnitude.
6. **Least squares by QR/SVD, not by `(A^T A)^-1 A^T b`.** The latter has cond(A)^2.

## Bun route

Own `luFactor`/`luSolve` from [linear-solve-check.md](templates/linear-solve-check.md), proven on known answers. For larger or more varied needs `ml-matrix` (npm 6.15.1, released 2026-10-19) provides decompositions; verify it against the template on two known systems before trusting it, and note its version in the proof line. Tridiagonal systems: Thomas algorithm, O(n), valid when diagonally dominant.

## Python stdlib route

No linear algebra in the standard library. For exact small systems use `fractions.Fraction` with Gaussian elimination: exact, no conditioning issue, but cost grows fast with n.

## Optional tier (requires uv)

`numpy`, `scipy.linalg.lu_factor` / `lu_solve` (LAPACK getrf/getrs; singular input raises a warning, pivots are 0-based), SVD and eigen routines: see [uv-tier.md](uv-tier.md). Their results enter the report only when run; otherwise write `not verified - needs uv for numpy/scipy`.

## Verifying a decomposition

LU: `P A = L U` to rounding; QR: `Q^T Q = I` and `A = Q R`; SVD: `A = U S V^T`, singular values sorted and non-negative; Cholesky: `A = L L^T`. Each is a one-line assertion against a random SPD or known matrix, and belongs in the test for any code that uses the decomposition.
