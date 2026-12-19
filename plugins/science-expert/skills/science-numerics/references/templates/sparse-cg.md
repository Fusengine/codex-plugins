---
name: sparse-cg
description: CSR sparse storage and conjugate gradients in TypeScript, proven against an analytic solution of a 1D Poisson problem
keywords: sparse, CSR, conjugate gradient, Poisson, finite differences
---

# Template: Sparse CSR and Conjugate Gradients (Bun + TypeScript)

## Usage

For a symmetric positive definite sparse system (finite-difference or finite-element Laplacians, normal equations of well-conditioned least squares). The problem is -u'' = 1 with u(0) = u(1) = 0, whose solution is u = x(1-x)/2; the three-point scheme is exact for quadratics, so the nodes must match to rounding. CG is invalid for non-symmetric or indefinite matrices: see [sparse.md](../sparse.md).

---

## `sparse-cg.ts`

```ts
// sparse-cg.ts - run: bun run sparse-cg.ts
// CSR storage and conjugate gradients for a symmetric positive definite system, proven against
// a known analytic answer: -u'' = 1 on (0,1), u(0) = u(1) = 0, whose solution is u = x(1-x)/2.
// The 3-point finite-difference scheme is exact for quadratics, so the nodes must match to rounding.
export interface Csr {
  n: number;
  rowPtr: number[];
  col: number[];
  val: number[];
}

/** Build CSR from (row, col, value) triplets sorted by row. */
export function fromTriplets(n: number, t: Array<[number, number, number]>): Csr {
  const rowPtr = new Array(n + 1).fill(0);
  for (const [r] of t) rowPtr[r + 1]++;
  for (let i = 0; i < n; i++) rowPtr[i + 1] += rowPtr[i];
  return { n, rowPtr, col: t.map((e) => e[1]), val: t.map((e) => e[2]) };
}

/** y = A x for CSR A: cost proportional to the number of stored entries, not n^2. */
export function matVec(a: Csr, x: number[]): number[] {
  const y = new Array(a.n).fill(0);
  for (let i = 0; i < a.n; i++) for (let k = a.rowPtr[i]; k < a.rowPtr[i + 1]; k++) y[i] += a.val[k] * x[a.col[k]];
  return y;
}

const dot = (u: number[], v: number[]): number => u.reduce((s, a, i) => s + a * v[i], 0);

/** Conjugate gradients, stops when ||r|| <= tol * ||b||. Valid only for symmetric positive definite A. */
export function conjugateGradient(a: Csr, b: number[], tol = 1e-12): { x: number[]; iterations: number; relResidual: number } {
  const x = new Array(a.n).fill(0);
  let r = b.slice();
  let p = r.slice();
  let rs = dot(r, r);
  const bNorm = Math.sqrt(dot(b, b));
  for (let it = 0; it < 10 * a.n; it++) {
    if (Math.sqrt(rs) <= tol * bNorm) return { x, iterations: it, relResidual: Math.sqrt(rs) / bNorm };
    const ap = matVec(a, p);
    const alpha = rs / dot(p, ap);
    for (let i = 0; i < a.n; i++) {
      x[i] += alpha * p[i];
      r[i] -= alpha * ap[i];
    }
    const rsNew = dot(r, r);
    p = r.map((ri, i) => ri + (rsNew / rs) * p[i]);
    rs = rsNew;
  }
  throw new Error("conjugate gradient did not converge");
}

const n = 200; // interior nodes
const h = 1 / (n + 1);
const triplets: Array<[number, number, number]> = [];
for (let i = 0; i < n; i++) {
  if (i > 0) triplets.push([i, i - 1, -1 / (h * h)]);
  triplets.push([i, i, 2 / (h * h)]);
  if (i < n - 1) triplets.push([i, i + 1, -1 / (h * h)]);
}
const a = fromTriplets(n, triplets);
const { x, iterations, relResidual } = conjugateGradient(a, new Array(n).fill(1));
const maxErr = Math.max(...x.map((v, i) => Math.abs(v - ((i + 1) * h * (1 - (i + 1) * h)) / 2)));
console.log(`n=${n} stored entries=${a.val.length} (dense would be ${n * n}) iterations=${iterations} rel.residual=${relResidual.toExponential(2)} max error vs analytic=${maxErr.toExponential(2)}`);
if (maxErr > 1e-9) throw new Error("cg solution differs from the analytic solution");
console.log("sparse-cg: OK");
```

---

## Output (Bun 1.4.5, executed 2026-12-17)

```text
n=200 stored entries=598 (dense would be 40000) iterations=100 rel.residual=8.82e-16 max error vs analytic=4.16e-17
sparse-cg: OK
```

598 stored entries instead of 40000, residual 8.8e-16, and a maximum error of 4.2e-17 against the closed form. The iteration count is a measured fact of this right-hand side, not a general guarantee.
