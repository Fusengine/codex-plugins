---
name: loans-amortization
description: Annuity payment formula, amortization schedule with final-payment adjustment, effective rate, and the invariants that prove a schedule
when-to-use: When a loan, lease or instalment plan must be scheduled or a payment, interest total or effective rate computed
keywords: annuity, amortization, level payment, effective annual rate, APR, schedule, interest, final payment
priority: high
related: money-decimal.md, official-sources.md, templates/loan-schedule-ts.md
---

# Loans and Amortization

Verified: 2026-12-17 | Sources: formulas are standard annuity mathematics; every figure computed on Bun 1.4.5 with decimal.js 10.6.0 ([loan-schedule-ts.md](templates/loan-schedule-ts.md)) and independently recomputed with Python 3.9.6 stdlib `decimal`. The 6% loan is invented. numpy-financial is not used: its 1.1.0 release requires Python 3.13 or newer (PyPI, read 2026-12-17), and floats are not exact money.

**Load when:** scheduling a loan, computing a payment, total interest or an effective rate.

## Formulas

With principal P, periodic rate r (nominal annual rate divided by periods per year) and n periods:

- Level payment: `P * r / (1 - (1 + r)^-n)`, rounded to cents.
- Interest of a period: `balance * r`, rounded to cents.
- Principal portion: `payment - interest`; new balance: `balance - principal portion`.
- Effective annual rate for monthly compounding: `(1 + r)^12 - 1`.

`r = 0` breaks the formula (division by zero): the payment is `P / n`. Handle it as its own branch.

## Rounding drift and the final payment

Rounding each period's interest and the level payment to cents leaves the balance a few cents away from zero at period n. Standard handling: the last payment equals the remaining balance plus that period's interest. The contract decides this and the rounding mode; the schedule states which it applied.

Executed: P = 10000.00, nominal 6% per year, 12 monthly payments, `ROUND_HALF_EVEN`:

| Item | Value |
|------|-------|
| Level payment | 860.66 |
| Period 1 | interest 50.00, principal 810.66, balance 9189.34 |
| Period 2 | interest 45.95, principal 814.71, balance 8374.63 |
| Period 12 (final) | payment 860.70, interest 4.28, principal 856.42, balance 0.00 |
| Total interest | 327.96 |
| Effective annual rate | 6.1678% (6.167781...) |

The Python stdlib recomputation returned payment 860.66, total interest 327.96 and final balance 0.00: the two routes agree.

## Invariants (the template asserts all of them)

1. Final balance is exactly `0.00`.
2. Principal portions sum to the loan amount.
3. Total paid equals principal plus total interest.
4. No balance goes negative.
5. The effective rate matches an independently computed value to the stated places.

## Variants that change the schedule

Day-count conventions (actual/365, 30/360), payment in advance, irregular first period, balloon payments, floating rates and fees inside the APR each change the numbers. Take the convention from the contract or the regulation that governs the product, cite it ([official-sources.md](official-sources.md)), and implement it as an explicit parameter; do not approximate it with the monthly formula and call it the contract's schedule.

## Output

Show inputs, convention, rounding mode, the schedule (or its first, second and last rows plus totals), the invariant results, and "To be validated by a qualified accountant".
