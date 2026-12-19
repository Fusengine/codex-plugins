---
name: linear-solve-check
description: Dependency-free LU solver with partial pivoting, 1-norm condition number, residual and error-bound report, proven on a known system and on Hilbert matrices
keywords: LU, partial pivoting, condition number, residual, Hilbert matrix, forward error
---

# Template: Checked Linear Solve (Bun + TypeScript)

## Usage

Solve `A x = b` and report three numbers together: residual, condition number and the forward error the condition number allows. A small residual does not mean a small error; the Hilbert matrices below show it. The explicit inverse in `cond1` costs O(n^3): use it for small matrices, or an estimator for large ones. For production-size dense problems prefer a maintained library (`ml-matrix`, 6.15.1 on npm, checked 2026-12-17) and keep this script as the independent check.

---

## `linear-solve-check.ts`

```ts
// linear-solve-check.ts - run: bun run linear-solve-check.ts
// Dense LU with partial pivoting, 1-norm condition number, residual and error-bound check.
// No dependency: small enough to read, proven below against known answers.
export type Matrix = number[][];

const EPS = Number.EPSILON; // 2^-52, float64 machine epsilon

/** LU factorisation with partial pivoting. Returns packed LU and the row permutation. */
export function luFactor(a: Matrix): { lu: Matrix; perm: number[] } {
  const n = a.length;
  const lu = a.map((row) => row.slice());
  const perm = Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(lu[i][k]) > Math.abs(lu[p][k])) p = i;
    if (lu[p][k] === 0) throw new Error("matrix is singular");
    [lu[k], lu[p]] = [lu[p], lu[k]];
    [perm[k], perm[p]] = [perm[p], perm[k]];
    for (let i = k + 1; i < n; i++) {
      lu[i][k] /= lu[k][k];
      for (let j = k + 1; j < n; j++) lu[i][j] -= lu[i][k] * lu[k][j];
    }
  }
  return { lu, perm };
}

/** Solve A x = b from a factorisation. */
export function luSolve({ lu, perm }: { lu: Matrix; perm: number[] }, b: number[]): number[] {
  const n = lu.length;
  const x = perm.map((p) => b[p]);
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) x[i] -= lu[i][j] * x[j];
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j < n; j++) x[i] -= lu[i][j] * x[j];
    x[i] /= lu[i][i];
  }
  return x;
}

const norm1 = (a: Matrix): number => Math.max(...a[0].map((_, j) => a.reduce((s, row) => s + Math.abs(row[j]), 0)));
const matVec = (a: Matrix, x: number[]): number[] => a.map((row) => row.reduce((s, v, j) => s + v * x[j], 0));
const infNorm = (v: number[]): number => Math.max(...v.map(Math.abs));

/** Exact 1-norm condition number cond1(A) = |A|1 |A^-1|1 (explicit inverse: for small n only). */
export function cond1(a: Matrix): number {
  const f = luFactor(a);
  const n = a.length;
  const inv: Matrix = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let j = 0; j < n; j++) {
    const col = luSolve(f, Array.from({ length: n }, (_, i) => (i === j ? 1 : 0)));
    col.forEach((v, i) => (inv[i][j] = v));
  }
  return norm1(a) * norm1(inv);
}

/** Solve, then report residual, condition number and the error the condition number allows. */
export function solveChecked(a: Matrix, b: number[]) {
  const x = luSolve(luFactor(a), b);
  const residual = infNorm(matVec(a, x).map((v, i) => v - b[i]));
  const cond = cond1(a);
  // A backward-stable solver gives relative forward error of order cond * eps.
  return { x, residual, cond, errorBound: cond * EPS };
}

// 1. Known answer: [[2,1],[1,3]] x = [3,5] has the exact solution [4/5, 7/5].
const small = solveChecked([[2, 1], [1, 3]], [3, 5]);
console.log("2x2 solution", small.x, "cond1", small.cond);
if (Math.abs(small.x[0] - 0.8) > 1e-15 || Math.abs(small.x[1] - 1.4) > 1e-15) throw new Error("2x2 known answer failed");

// 2. Hilbert matrix: tiny residual, large error. b = H * ones, so the exact answer is all ones.
for (const n of [4, 8, 12]) {
  const h: Matrix = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1)));
  const { x, residual, cond, errorBound } = solveChecked(h, matVec(h, new Array(n).fill(1)));
  const forward = infNorm(x.map((v) => v - 1));
  console.log(`hilbert n=${n}  cond1=${cond.toExponential(2)}  residual=${residual.toExponential(2)}  error=${forward.toExponential(2)}  bound=${errorBound.toExponential(2)}`);
  if (n === 8 && !(residual < 1e-15 && forward > 1e-9)) throw new Error("expected small residual and large error at n=8");
}
console.log("linear-solve-check: OK");
```

---

## Output (Bun 1.4.5, executed 2026-12-17)

```text
2x2 solution [ 0.8, 1.4 ] cond1 3.2
hilbert n=4  cond1=2.84e+4  residual=1.11e-16  error=6.11e-13  bound=6.30e-12
hilbert n=8  cond1=3.39e+10  residual=4.44e-16  error=4.19e-7  bound=7.52e-6
hilbert n=12  cond1=3.83e+16  residual=8.88e-16  error=3.56e-1  bound=8.51e+0
linear-solve-check: OK
```

Reading it: at n=8 the residual is 4.4e-16 (looks perfect) while the error is 4.2e-7; at n=12 cond1 is 3.8e16, beyond 1/eps, and the error is 0.36: the solve returned noise. The bound `cond * eps` holds in every row.
