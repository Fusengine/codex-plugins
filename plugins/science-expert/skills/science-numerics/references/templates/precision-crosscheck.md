---
name: precision-crosscheck
description: Bun + TypeScript script that runs a computation in float64 and in 60-digit decimal.js and reports the error in ulps
keywords: ulp, compensated summation, neumaier, cancellation, decimal.js, cross-check
---

# Template: Precision Cross-Check (Bun + TypeScript)

## Usage

Run the same computation in float64 and at 60 digits, then measure the float64 error in ulps. Copy `ulp`, `errorInUlps`, `neumaierSum` and `exactSum` into the script that needs them; replace the two demonstrations with the real computation. Install once: `bun add decimal.js` (10.6.0 on the npm registry, checked 2026-12-17).

Note: `decimal.js` reads a JS number through its shortest decimal string, so `new Decimal(0.1)` is exactly 0.1, not the stored binary value. The reference is therefore the mathematically intended sum, which is what you want to compare against.

---

## `precision-crosscheck.ts`

```ts
// precision-crosscheck.ts - run: bun run precision-crosscheck.ts
// Same computation in float64 and in decimal.js at 60 digits, with an error report in ulps.
import Decimal from "decimal.js";

Decimal.set({ precision: 60 });

const f64 = new Float64Array(1);
const u64 = new BigInt64Array(f64.buffer);

/** Spacing between a positive float64 and the next one (the "ulp" of x). */
export function ulp(x: number): number {
  f64[0] = Math.abs(x);
  u64[0] += 1n;
  const next = f64[0];
  return next - Math.abs(x);
}

/** Error of `got` against the high-precision `ref`, measured in ulps of the reference. */
export function errorInUlps(got: number, ref: Decimal): number {
  return new Decimal(got).minus(ref).abs().div(ulp(ref.toNumber())).toNumber();
}

/** Plain left-to-right float summation. */
export const naiveSum = (xs: number[]): number => xs.reduce((a, x) => a + x, 0);

/** Neumaier compensated summation: also correct when a term is larger than the running sum. */
export function neumaierSum(xs: number[]): number {
  let sum = 0;
  let comp = 0;
  for (const x of xs) {
    const t = sum + x;
    comp += Math.abs(sum) >= Math.abs(x) ? sum - t + x : x - t + sum;
    sum = t;
  }
  return sum + comp;
}

/** Exact decimal sum. decimal.js reads a JS number through its shortest decimal string, so 0.1 means exactly 0.1. */
export const exactSum = (xs: number[]): Decimal => xs.reduce((a, x) => a.plus(x), new Decimal(0));

const report = (label: string, got: number, ref: Decimal): void =>
  console.log(`${label.padEnd(30)} ${got.toPrecision(17).padEnd(24)} error ${errorInUlps(got, ref).toPrecision(3)} ulp`);

// 1. Summation: 0.1 is not exact in binary, so a million additions drift; a large term hides small ones.
const tenths = Array.from({ length: 1_000_000 }, () => 0.1);
const refTenths = exactSum(tenths);
report("sum of 1e6 x 0.1, naive", naiveSum(tenths), refTenths);
report("sum of 1e6 x 0.1, neumaier", neumaierSum(tenths), refTenths);

const cancel = [1e16, 1, -1e16, 1];
console.log("cancel naive", naiveSum(cancel), "neumaier", neumaierSum(cancel), "exact", exactSum(cancel).toString());
if (neumaierSum(cancel) !== 2 || naiveSum(cancel) === 2) throw new Error("summation check failed");

// 2. Cancellation: (1 - cos x) / x^2 tends to 1/2 as x -> 0; the rewritten form 2 sin^2(x/2) / x^2 is stable.
const x = 1e-8;
const refCos = new Decimal(1).minus(new Decimal(x).cos()).div(new Decimal(x).pow(2));
const naive = (1 - Math.cos(x)) / (x * x);
const stable = (2 * Math.sin(x / 2) ** 2) / (x * x);
console.log(`reference                      ${refCos.toSignificantDigits(17).toString()}`);
report("(1-cos x)/x^2, naive", naive, refCos);
report("2 sin^2(x/2)/x^2, stable", stable, refCos);
if (errorInUlps(stable, refCos) > 4) throw new Error("stable form lost accuracy");
if (errorInUlps(naive, refCos) < 1e6) throw new Error("expected the naive form to lose most digits");
console.log("precision-crosscheck: OK");
```

---

## Output (Bun 1.4.5, executed 2026-12-17)

```text
sum of 1e6 x 0.1, naive        100000.00000133288       error 9.16e+4 ulp
sum of 1e6 x 0.1, neumaier     100000.00000000000       error 0.00 ulp
cancel naive 1 neumaier 2 exact 2
reference                      0.5
(1-cos x)/x^2, naive           0.0000000000000000       error 4.50e+15 ulp
2 sin^2(x/2)/x^2, stable       0.50000000000000000      error 0.0375 ulp
precision-crosscheck: OK
```

The naive million-term sum is off by about 9.2e4 ulps and the naive cancellation form returns 0 where the answer is 0.5; both fixes are within one ulp. A script that does not reach "OK" has failed its proof.

---

## Notes

- The Python standard-library equivalent is [precision-crosscheck-py.md](precision-crosscheck-py.md).
- For transcendental references beyond decimal.js see the optional tier in [uv-tier.md](../uv-tier.md).
