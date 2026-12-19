---
name: exact-arithmetic
description: Choosing integers, rationals or decimals instead of binary floating point, on Bun (bigint, decimal.js, mathjs) and on the Python standard library (int, fractions, decimal)
when-to-use: A result must be exact, a comparison must be reliable, or a number exceeds 2^53
keywords: bigint, decimal.js, mathjs fraction, fractions.Fraction, decimal.Decimal, precision, rounding mode, exact arithmetic
priority: high
related: interval-bounds.md, runtime-detection.md, bun-typescript.md, python-stdlib.md
---

# Exact arithmetic

**Load when:** a figure is money-like, a ratio, a count above 2^53, or any value that is later compared with `==`.

Verified: 2026-12-17 | Sources: https://mikemcl.github.io/decimal.js/ (constructor, defaults), https://mathjs.org/docs/datatypes/fractions.html, https://mathjs.org/docs/datatypes/bignumbers.html, https://docs.python.org/3.9/library/decimal.html, https://docs.python.org/3.9/library/fractions.html, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt.

---

## Which type for which quantity

| Quantity | Bun + TypeScript | Python stdlib | Pitfall |
|----------|------------------|---------------|---------|
| Integers beyond 2^53 | `bigint` (`10n`, `**`) | `int` | `bigint` and `number` never mix in one expression; `JSON.stringify` throws on a `bigint`, send it as a string |
| Ratios, repeating decimals | `fraction` of `mathjs` (fraction.js inside) | `fractions.Fraction` | mathjs: trigonometric functions convert a fraction to `number` |
| Decimal money, rates | `decimal.js` | `decimal.Decimal` | the rounding mode is part of the result: state it |
| Many digits of an irrational | `decimal.js` (`sqrt`, `ln`, `exp`, `sin`...) at raised precision | none (use `mpmath` via uv, tier 3) | check the last digits with a second route (`interval-bounds.md`) |
| Symbolic algebra | none verified on Bun | none (use `sympy` via uv, tier 3) | report "not verified - needs uv" if uv is absent |

Never use `number` / `float` for money, and never compare two floats with `==`; the tolerance method lives in `science-numerics`.

## Set precision and rounding explicitly

`decimal.js` rounds results to a configurable number of significant digits and a rounding mode; the defaults are 20 digits and half-up. Python's `decimal` defaults to 28 digits. A default that silently truncates a division is the commonest exact-arithmetic bug: always set both values at the top of the script, and prefer `Decimal.clone({...})` to the global `Decimal.set` when two parts of a script need different settings.

```ts
// exact.ts
import { strict as assert } from "node:assert";
import Decimal from "decimal.js";
import { add, format, fraction } from "mathjs";

// Ten times 0.1: float drifts, decimal and rational do not.
let floatSum = 0;
let decimalSum = new Decimal(0);
for (let i = 0; i < 10; i++) {
  floatSum += 0.1;
  decimalSum = decimalSum.plus("0.1");
}
assert.notEqual(floatSum, 1);
assert.ok(decimalSum.equals(1));
console.log("float sum =", floatSum, "| decimal sum =", decimalSum.toString());

// The default precision bites: 1/3 keeps 20 significant digits unless configured.
console.log("default  :", new Decimal(1).div(3).toString());
const Wide = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_EVEN });
console.log("precision:", new Wide(1).div(3).toString());

// Integers beyond 2^53 stay exact as bigint; number does not.
const exact = 2n ** 100n;
assert.equal(exact.toString(), "1267650600228229401496703205376");
assert.notEqual(BigInt(2 ** 100 + 1), exact + 1n);
console.log("2^100 =", exact.toString());

// Rationals: 1/3 + 1/6 = 1/2 exactly.
const half = add(fraction("1/3"), fraction("1/6"));
assert.equal(format(half), "1/2");
console.log("1/3 + 1/6 =", format(half));
```

The same checks on the standard library:

```python
# exact.py
from decimal import ROUND_HALF_EVEN, Decimal, localcontext
from fractions import Fraction

float_sum = sum([0.1] * 10)
decimal_sum = sum([Decimal("0.1")] * 10)
assert float_sum != 1 and decimal_sum == 1
print("float sum =", float_sum, "| decimal sum =", decimal_sum)

with localcontext() as ctx:  # change precision and rounding in one block only
    ctx.prec = 40
    ctx.rounding = ROUND_HALF_EVEN
    print("precision:", Decimal(1) / Decimal(3))

assert 2**100 == 1267650600228229401496703205376
assert Fraction(1, 3) + Fraction(1, 6) == Fraction(1, 2)
print("2^100 =", 2**100, "| 1/3 + 1/6 =", Fraction(1, 3) + Fraction(1, 6))
```

## Money in one sentence

Hold money as integer minor units (`bigint` / `int`) or as `Decimal` with a stated scale, round once at the end with a named mode, and allocate shares with the largest-remainder method so cents are never lost. The full rules (double entry, tax, amortization) belong to `science-accounting`.
