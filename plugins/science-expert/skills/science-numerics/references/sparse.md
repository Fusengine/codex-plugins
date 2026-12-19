---
name: sparse
description: Sparse matrix storage and solvers - CSR, direct versus iterative, conjugate gradients, tridiagonal systems, with a proven TypeScript route and the optional scipy tier
when-to-use: A matrix is mostly zeros (grids, graphs, finite differences), a dense solve is too slow or too large, choosing a solver for a sparse system
---

# Sparse Systems

Verified: 2026-12-17 | Sources: measured by [sparse-cg.md](templates/sparse-cg.md); scipy `spsolve` and `cg` (Context7 `/scipy/scipy`, scipy/doc/source/reference/sparse.rst and sparse.linalg.rst).

## When sparse pays

Store only non-zeros when the fill is a few percent or less. The measured example: a 200-node 1D Poisson matrix has 598 stored entries instead of 40000. Matrix-vector products then cost the number of stored entries, which is what makes iterative solvers cheap.

## Formats

| Format | Use |
|--------|-----|
| Triplets / COO (row, col, value) | assembling, easy to append |
| CSR (row pointers, column indices, values) | row-wise matrix-vector products, the working format (the template builds it) |
| CSC | column access, factorisations |

Assemble in triplets, convert once to CSR, never mutate CSR in a loop.

## Direct or iterative

| Situation | Choice |
|-----------|--------|
| Tridiagonal | Thomas algorithm, O(n), exact in one pass |
| Medium size, one or few solves, any structure | sparse direct (scipy `spsolve`, optional tier) |
| Very large, symmetric positive definite | conjugate gradients, with a preconditioner when cond is large |
| Non-symmetric | GMRES or BiCGSTAB class methods (optional tier; no verified Bun library) |

Conjugate gradients is valid only for symmetric positive definite matrices; on anything else it can stall or diverge silently, so assert symmetry first.

## Proof pattern

1. Pick a problem with a closed form (-u'' = 1 gives u = x(1-x)/2).
2. Solve with the sparse method.
3. Report residual `|b - Ax| / |b|`, error against the closed form, and the iteration count.

Measured: relative residual 8.8e-16, maximum error 4.2e-17. Iteration counts depend on the right-hand side and the spectrum; never promise "n iterations" from one case.

## Convergence and tolerance

Stop on the relative residual, `|r| <= tol * |b|`, not on the change between iterates (small steps do not imply small error). A residual tolerance below about `cond * eps` cannot be met; ask for what the conditioning allows ([conditioning-stability.md](conditioning-stability.md)).

## Optional tier (requires uv)

`scipy.sparse` (CSR arrays), `scipy.sparse.linalg.spsolve` for direct solves and `cg` for conjugate gradients, with the 1000x1000 `spsolve` example in the scipy docs checking against a dense solve to 1e-9: see [uv-tier.md](uv-tier.md). Not executed in this repository (no uv).
