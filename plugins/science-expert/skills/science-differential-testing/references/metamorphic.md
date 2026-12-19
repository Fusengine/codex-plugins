---
name: metamorphic
description: Metamorphic testing when no oracle exists - relations between runs (shift, scale, permutation, refinement), how to derive them, and an executed example that catches a numerically unstable standard deviation
when-to-use: A result has no independent reference, or the reference is as suspect as the code
keywords: metamorphic testing, metamorphic relation, invariance, shift invariance, scale, permutation, Welford, cancellation, fast-check
priority: medium
related: differential.md, property-based.md
---

# Metamorphic tests

**Load when:** there is no trusted answer to compare with, but the function obeys a rule that relates its outputs on related inputs.

Verified: 2026-12-17 | Sources: https://fast-check.dev/docs/reference/runners/ (`assert` returns a promise); example executed on Bun 1.4.5 with fast-check 5.0.0.

---

## Idea

Instead of asking "is `f(x)` right?", ask "does `f` behave consistently when `x` is changed in a way whose effect is known?". A violated relation proves a defect without knowing the true value.

| Relation | Form | Typical use |
|----------|------|-------------|
| Shift invariance | `f(x + c) = f(x)` | spread measures, differences |
| Scale law | `f(k x) = \|k\| f(x)` | standard deviation, norms |
| Permutation invariance | `f(permute(x)) = f(x)` | sums, statistics, set operations |
| Additivity / linearity | `f(a + b) = f(a) + f(b)` | linear operators, convolution |
| Refinement | halving the step changes the result by the expected order | integrators, quadrature |
| Duality | two formulations of one quantity agree | optimization (primal/dual) |
| Inverse | `g(f(x)) = x` | transforms, parsers |

Derive relations from the mathematics of the problem, then check each with tolerances justified by the size of the inputs (a shift of 1e6 moves each value by up to one unit in the last place of 1e6, about 1.2e-10). A relation that holds for exact arithmetic but not for floats is a finding about the implementation, not a reason to drop the relation.

## Executed example: an unstable standard deviation

Two implementations of the sample standard deviation; the shift relation separates them.

```ts
// metamorphic.ts
import { strict as assert } from "node:assert";
import * as fc from "fast-check";

/** Welford's single-pass algorithm: stable. */
function sdWelford(xs: number[]): number {
  let n = 0;
  let mean = 0;
  let m2 = 0;
  for (const x of xs) {
    n += 1;
    const d = x - mean;
    mean += d / n;
    m2 += d * (x - mean);
  }
  return Math.sqrt(m2 / (n - 1));
}

/** Textbook sum-of-squares formula: cancels catastrophically when the mean is large. */
function sdNaive(xs: number[]): number {
  const n = xs.length;
  const s = xs.reduce((a, x) => a + x, 0);
  const q = xs.reduce((a, x) => a + x * x, 0);
  return Math.sqrt((q - (s * s) / n) / (n - 1));
}

const near = (a: number, b: number, abs: number, rel: number): boolean =>
  Math.abs(a - b) <= Math.max(abs, rel * Math.max(Math.abs(a), Math.abs(b)));

const data = fc.array(fc.double({ min: -1000, max: 1000, noNaN: true }), { minLength: 2, maxLength: 50 });
const shift = fc.double({ min: -1e6, max: 1e6, noNaN: true });
const factor = fc.double({ min: -100, max: 100, noNaN: true });

await fc.assert(
  fc.property(data, shift, factor, (xs, c, k) => {
    const base = sdWelford(xs);
    const shifted = near(sdWelford(xs.map((x) => x + c)), base, 1e-6, 1e-9); // abs: ulp(1e6) is ~1e-10
    const scaled = near(sdWelford(xs.map((x) => k * x)), Math.abs(k) * base, 1e-9, 1e-9);
    const reversed = near(sdWelford([...xs].reverse()), base, 1e-9, 1e-9);
    return shifted && scaled && reversed;
  }),
  { seed: 11, numRuns: 2000 },
);
console.log("Welford: shift, scale and permutation relations hold over 2000 runs (seed 11)");

// The same relation exposes the naive formula on one small, fixed input.
const small = [0.1, 0.2, 0.3, 0.4];
const offset = small.map((x) => x + 1e9);
console.log("naive   sd(x) =", sdNaive(small), "| sd(x + 1e9) =", sdNaive(offset));
console.log("Welford sd(x) =", sdWelford(small), "| sd(x + 1e9) =", sdWelford(offset));
assert.ok(near(sdNaive(small), sdWelford(small), 1e-12, 1e-12));
assert.ok(!near(sdNaive(offset), sdNaive(small), 1e-6, 1e-6), "naive formula should violate shift invariance");
assert.ok(near(sdWelford(offset), sdWelford(small), 1e-6, 1e-6));
```

The relation needed no reference value: it found the unstable formula, and it also guards the stable one against future regressions. When a relation fails on a library function, shrink the input (`property-based.md`) and report the smallest case.
