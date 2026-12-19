---
name: interval-bounds
description: Reporting a computed result as a guaranteed interval instead of a point value, with outward rounding on Bun (decimal.js) and an independent bigint check
when-to-use: A figure feeds a decision, a threshold or a comparison and its rounding error must be bounded, not guessed
keywords: interval arithmetic, outward rounding, ROUND_FLOOR, ROUND_CEIL, decimal.js, bigint, isqrt, guaranteed bound
priority: medium
related: exact-arithmetic.md, provenance-format.md
---

# Interval bounds

**Load when:** a result is compared with a threshold, used as a tolerance, or published with a number of digits that must all be right.

Verified: 2026-12-17 | Sources: https://mikemcl.github.io/decimal.js/ (`clone`, rounding modes `ROUND_FLOOR` / `ROUND_CEIL`, `sqrt`, `div`).

---

## Why a bound beats a point value

A point value says "about 0.3". A bound says "between 0.299999 and 0.300001, guaranteed". When the answer is compared with a limit, only the bound settles the comparison: if the limit lies inside the interval the honest answer is "undecided at this precision", and the fix is more precision, not a guess. A point value computed in floating point hides this.

| Situation | Report |
|-----------|--------|
| Exact arithmetic is possible (integers, rationals, decimals) | the exact value, no interval |
| Irrational result (roots, logs) used as a limit | an interval with outward rounding |
| Interval too wide to decide | recompute at higher precision; never narrow it by hand |

## Outward rounding on decimal.js

Make two constructors with `Decimal.clone`: one rounds toward minus infinity (lower ends), one toward plus infinity (upper ends). An instance method uses its own constructor's configuration, so a value created by the floor constructor keeps flooring through the whole expression. For operands that are positive and monotone operations the lower end of the result is built from lower ends, the upper end from upper ends; division crosses them (`lo / o.hi`, `hi / o.lo`). Negative operands and non-monotone functions need a case analysis (sign split, extrema) before this class applies.

```ts
// interval.ts
import { strict as assert } from "node:assert";
import Decimal from "decimal.js";

const Lo = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_FLOOR });
const Hi = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_CEIL });

/** Closed interval [lo, hi] of positive operands; every operation rounds outward. */
export class Interval {
  constructor(
    readonly lo: Decimal,
    readonly hi: Decimal,
  ) {
    if (lo.gt(hi)) throw new RangeError("lo > hi");
  }

  /** Enclosure of a decimal string at the working precision. */
  static of(x: string): Interval {
    return new Interval(new Lo(x), new Hi(x));
  }
  plus(o: Interval): Interval {
    return new Interval(this.lo.plus(o.lo), this.hi.plus(o.hi));
  }
  times(o: Interval): Interval {
    return new Interval(this.lo.times(o.lo), this.hi.times(o.hi));
  }
  div(o: Interval): Interval {
    return new Interval(this.lo.div(o.hi), this.hi.div(o.lo));
  }
  sqrt(): Interval {
    return new Interval(this.lo.sqrt(), this.hi.sqrt());
  }
}

/** Integer square root by Newton's method: the independent check of the enclosure. */
function isqrt(n: bigint): bigint {
  if (n < 2n) return n;
  let x = n;
  let y = (x + 1n) / 2n;
  while (y < x) {
    x = y;
    y = (x + n / x) / 2n;
  }
  return x;
}

// Check 1: sqrt(2) at 40 significant digits against the exact integer square root.
const root2 = Interval.of("2").sqrt();
const floorDigits = new Lo(isqrt(2n * 10n ** 78n).toString()).div((10n ** 39n).toString());
assert.ok(root2.lo.equals(floorDigits), "lower end differs from floor(sqrt(2) * 10^39)");
assert.ok(root2.hi.minus(root2.lo).lte("2e-39"), "enclosure wider than 2 ulp");

// Check 2: a composite expression, sqrt(2) * 3 / 7 + 1 / 3.
const one = Interval.of("1");
const three = Interval.of("3");
const bound = root2.times(three).div(Interval.of("7")).plus(one.div(three));
const width = bound.hi.minus(bound.lo);
const viaFloat = (Math.sqrt(2) * 3) / 7 + 1 / 3;
assert.ok(bound.lo.lte(bound.hi) && width.lt("1e-37"));
assert.ok(bound.lo.minus(1e-15).lte(viaFloat) && bound.hi.plus(1e-15).gte(viaFloat));

console.log("sqrt(2)  in [" + root2.lo.toFixed(39) + ", " + root2.hi.toFixed(39) + "]");
console.log("expr     in [" + bound.lo.toFixed(38) + ", " + bound.hi.toFixed(38) + "]");
console.log("width    = " + width.toExponential(1) + "; float64 value " + viaFloat + " lies within 1e-15");
```

The check against `isqrt` matters: it does not share code with decimal.js, so a bug in the interval class cannot hide behind itself. A cross-check with the same library at higher precision is weaker evidence; say so in the report when that is the only second route.

## Reading and reporting a bound

- Report the interval and the working precision, never only the midpoint.
- A decision is valid only if the whole interval is on one side of the limit.
- Digits shared by `lo` and `hi` are the guaranteed digits; the rest are not.
- Propagated input uncertainty (measured constants, see `constants-provenance.md`) is a separate interval: widen the inputs first, then compute.
