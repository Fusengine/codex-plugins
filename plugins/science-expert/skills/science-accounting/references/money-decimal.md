---
name: money-decimal
description: Exact money arithmetic - decimal libraries, rounding modes, allocation without losing cents, integer minor units
when-to-use: Before any amount is added, multiplied, divided, rounded or split
keywords: decimal.js, big.js, dinero.js, bigint, quantize, ROUND_HALF_EVEN, ROUND_HALF_UP, largest remainder, allocation
priority: high
related: double-entry.md, tax-computation.md, currency.md
---

# Money: Decimal Arithmetic, Rounding, Allocation

Verified: 2026-12-17 | Sources: https://mikemcl.github.io/decimal.js/ (rounding modes, `toDecimalPlaces`, default `rounding` 4), https://docs.python.org/3.9/library/decimal.html (default context `ROUND_HALF_EVEN`, prec 28), registry JSON https://registry.npmjs.org/decimal.js (10.6.0, 2025-07-06), https://registry.npmjs.org/big.js (7.0.1, 2025-04-21), https://registry.npmjs.org/dinero.js (2.0.2, 2026-03-13). Every figure below was computed by executing code on Bun 1.4.5 and Python 3.9.6.

**Load when:** an amount is computed, rounded or split.

## Why not float

`0.1 + 0.2` is `0.30000000000000004` in binary floating point and `0.3` in decimal (executed). The Python documentation names accounting as the reason decimal exists: strict equality invariants. A float that already holds a money value has lost its exactness before the first operation, so inputs enter as strings.

## Rounding mode changes the cents

| Value | `ROUND_HALF_EVEN` | `ROUND_HALF_UP` |
|-------|------|------|
| 2.345 to 2 dp | 2.34 | 2.35 |
| 2.355 to 2 dp | 2.36 | 2.36 |
| 0.125 to 2 dp | 0.12 | 0.13 |
| -2.345 to 2 dp | -2.34 | -2.35 |

Defaults differ by library: a fresh decimal.js has `rounding` 4 (`ROUND_HALF_UP`) and `precision` 20 (executed); Python's default context is `ROUND_HALF_EVEN`, precision 28. Moving a calculation between the two runtimes without setting the mode changes results. The mode comes from the governing rule (statute, contract, accounting policy); when none is cited, say so and keep the choice visible in the output.

## decimal.js on Bun

```ts
import Decimal from "decimal.js";

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_EVEN });
const net = new Decimal("19.99").times("3"); // strings in, never numbers
const rounded = net.times("0.20").toDecimalPlaces(2, Decimal.ROUND_HALF_EVEN);
console.log(rounded.toFixed(2)); // 59.97 x 0.20 = 11.994, rounded to 11.99
```

- `toDecimalPlaces(dp, rm)` takes `dp` 0 to 1e9 and `rm` 0 to 8; without `rm` it uses the global `rounding`.
- `toFixed(2)` prints trailing zeros; `toString()` does not. Use `toFixed` for money output.
- Division needs `precision` large enough that the quotient is not cut before the final rounding; 40 is a safe working value for money.

## Python stdlib route

```python
from decimal import Decimal, ROUND_HALF_EVEN
cents = (Decimal("59.97") * Decimal("0.20")).quantize(Decimal("0.01"), rounding=ROUND_HALF_EVEN)  # 11.99
```

`Decimal(0.1)` converts the float exactly and gives a long binary expansion; always build from a string.

## Allocation without losing cents

Dividing 100.00 by 3 gives 33.33 three times and loses 0.01. Largest-remainder allocation works on integer minor units: floor each share, then hand the leftover cents to the largest fractional remainders (ties to the lower index).

| Split | Result | Sum |
|-------|--------|-----|
| 100.00 in 3 equal parts | 33.34 + 33.33 + 33.33 | 100.00 |
| 100.01 at weights 50/30/20 | 50.01 + 30.00 + 20.00 | 100.01 |

The runnable implementation is `allocate` in [ledger-check-ts.md](templates/ledger-check-ts.md) and [ledger-check-py.md](templates/ledger-check-py.md); both sum back exactly in the executed checks. Dinero.js 2.0.2 ships `allocate` too: `allocate(dinero({ amount: 10000, currency: USD }), [1, 1, 1])` returned amounts 3334, 3333, 3333 (executed; `USD` imported from `dinero.js/currencies`).

## Choosing a representation

| Option | Use when | Watch for |
|--------|----------|-----------|
| decimal.js 10.6.0 | rates, percentages, division, long chains | set `rounding` explicitly; slow release cadence but stable |
| big.js 7.0.1 | small footprint, only `+ - * /` and rounding | fewer methods, same discipline |
| `bigint` minor units | ledgers, storage, allocation | rates need a separate decimal step; no fractional cents |
| dinero.js 2.0.2 | typed currency objects, `allocate`, `add` | amounts are integer minor units; currency exponent comes from the currency object |
| currency.js 2.0.4 | avoid for new work | last release 2021 (registry) |

Store and transmit amounts as strings or integer minor units; convert to a display format only at the output edge.
