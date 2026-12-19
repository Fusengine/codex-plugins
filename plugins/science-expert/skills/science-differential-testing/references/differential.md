---
name: differential
description: Comparing a production implementation with a reference - choosing the reference, exact versus tolerance comparison, ULP distance, a mismatch report, and who is wrong when they disagree
when-to-use: Before writing a differential test, choosing a tolerance, or triaging a mismatch between two implementations
keywords: differential testing, reference implementation, oracle, tolerance, ULP, relative error, NaN, signed zero, mismatch triage
priority: critical
related: property-based.md, cross-language-harness.md, templates/differential-harness.md
---

# Differential testing

**Load when:** an implementation must be shown to compute what a reference computes.

Verified: 2026-12-17 | Sources: https://docs.python.org/3.9/library/math.html (`math.ulp`, `math.nextafter` exist on 3.9), https://bun.com/docs/test (`bun:test`); the comparator below was executed on Bun 1.4.5.

---

## The reference decides what "correct" means

A reference is chosen for independence and clarity, never for speed. In order of preference:

| Reference | Use when | Risk |
|-----------|----------|------|
| Brute force on small inputs | the problem has a definition you can enumerate | does not scale; cover large inputs by invariants |
| Exact arithmetic version of the same formula (`bigint`, decimals, fractions) | the production code uses floats | shares the formula, so a wrong formula passes both |
| A maintained library that already solves it | one exists and is trusted | its own bugs and conventions (axis order, rounding) |
| A second implementation in another language written from the spec | high-stakes code | two readings of an ambiguous spec; settle the spec first |

Write the spec before the reference: inputs, domain, output, tolerances, tie-break rules, error behaviour. Disagreement over an unwritten rule is the commonest "bug".

## Choosing the comparison

| Outputs | Compare with |
|---------|--------------|
| integers, strings, decimals, booleans, enums | exact equality |
| floats from the same formula in one language | absolute and relative tolerance from the spec |
| floats after long computations | tolerance from an error bound (`science-numerics`), then the measured ULP distance as a report line |
| NaN, infinities, signed zero | an explicit policy written in the comparator, never left to `==` |

The tolerance comes from the spec or an error analysis. Raising it until the run is green hides the defect the test exists to find. Relative tolerance alone fails near zero (a value of `1e-17` against `0` is infinitely far in relative terms), absolute alone fails at large magnitudes: use both and accept when either holds.

```ts
// compare.ts
import { strict as assert } from "node:assert";

/** Absolute and relative tolerance taken from the spec, never tuned to turn a run green. */
export interface Tolerance {
  abs: number;
  rel: number;
}

const view = new DataView(new ArrayBuffer(8));

/** Map a float64 onto an integer line where adjacent floats differ by 1. */
function ordered(x: number): bigint {
  view.setFloat64(0, x);
  const bits = view.getBigInt64(0);
  return bits < 0n ? -(bits & 0x7fffffffffffffffn) : bits;
}

/** Distance in units in the last place; null when either value is NaN. */
export function ulpDistance(a: number, b: number): bigint | null {
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  const d = ordered(a) - ordered(b);
  return d < 0n ? -d : d;
}

/** NaN matches NaN, infinities must match exactly, -0 equals +0, finite values use abs OR rel. */
export function close(a: number, b: number, tol: Tolerance): boolean {
  if (Number.isNaN(a) || Number.isNaN(b)) return Number.isNaN(a) && Number.isNaN(b);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
  return Math.abs(a - b) <= Math.max(tol.abs, tol.rel * Math.max(Math.abs(a), Math.abs(b)));
}

assert.equal(ulpDistance(1, 1 + 2 ** -52), 1n);
assert.equal(ulpDistance(0, -0), 0n);
assert.equal(ulpDistance(0.1 + 0.2, 0.3), 1n);
assert.equal(ulpDistance(Number.NaN, 1), null);
assert.ok(close(0.1 + 0.2, 0.3, { abs: 0, rel: 1e-15 }));
assert.ok(!close(1, 1.001, { abs: 1e-9, rel: 1e-9 }));
assert.ok(!close(1e-17, 0, { abs: 0, rel: 1e-9 }), "relative tolerance alone rejects values near zero");
assert.ok(close(1e-17, 0, { abs: 1e-12, rel: 1e-9 }));
assert.ok(close(Number.NaN, Number.NaN, { abs: 0, rel: 0 }) && close(0, -0, { abs: 0, rel: 0 }));
console.log("0.1 + 0.2 vs 0.3:", ulpDistance(0.1 + 0.2, 0.3), "ULP apart");
```

## A mismatch report worth reading

Every failure prints what is needed to replay it: the seed, the case index, the full input, the reference value, the production value, and for floats the absolute error, relative error and ULP distance. `templates/differential-harness.md` prints seed, index, input, want and got; add the three error figures for float outputs.

## When they disagree

1. Replay with the printed seed; shrink the input (`property-based.md`) to the smallest case.
2. Compute the case by hand or with a third route (exact arithmetic, a library, a published value). Decide which side is wrong: the reference can be the buggy one.
3. If the spec is silent, fix the spec first, then the code, then add the case to the permanent edge list.
4. Never delete a failing case to go green; never loosen a tolerance without a written error bound.
5. A harness that has never failed is unproven: plant a defect once (the negative control of the template) and see the run fail.
