---
name: science-accounting
description: "Use when an accounting or financial calculation must be exact and traceable — decimal money arithmetic and rounding modes, double-entry balance checks, VAT/sales tax computation, amortization schedules and loan interest, depreciation, currency conversion, payroll-style percentage chains, reconciliation; rules come from official sources with date and the result is marked for validation by an accountant. Do not use for: marketing ROAS and attribution (marketing-measurement); payment integration code (framework experts, e.g. laravel-billing); legal or tax advice."
---

<objective>
Computes money exactly: decimal arithmetic with a stated rounding mode, balanced
double-entry journals, tax and VAT amounts, loan schedules, depreciation and currency
conversion, each proven by executed code. Rules and rates come from an official source
cited with URL, retrieval date and jurisdiction, never stored as permanent facts. Every
output is marked "to be validated by a qualified accountant".
Not covered: marketing ROAS and attribution ($marketing-expert:marketing-measurement),
payment integration code ($laravel-expert:laravel-billing and the framework experts),
legal or tax advice.
</objective>

# Accounting Calculations

Follow OpenAI's Usage Policies: https://openai.com/policies/usage-policies/

## Agent Workflow (mandatory)

Before any calculation, launch in parallel (one message, one `spawn_agent` call each):

1. **explore-codebase** - find existing money types, rounding helpers, ledger or invoice code and the currencies in use
2. **research-expert** - fetch the official rule or rate for the jurisdiction and period; return URL and date
3. **mcp__context7__query-docs** (`decimal.js`, or Python `decimal`) - confirm each call before writing it

Then compute with executed code (runtime order in `science-compute-verify`) and print the proof line. After writing files in a repo, run **sniper**.

---

## Overview

| Need | Method | Reference |
|------|--------|-----------|
| Add, multiply, round money | decimal strings, never `number`; rounding mode stated | [money-decimal.md](references/money-decimal.md) |
| Split an amount without losing cents | largest-remainder allocation on integer minor units | [money-decimal.md](references/money-decimal.md) |
| Journal entries | each entry balances; trial balance totals zero | [double-entry.md](references/double-entry.md) |
| VAT or sales tax | rate from an official source; line vs total rounding policy | [tax-computation.md](references/tax-computation.md) |
| Loan or lease payments | annuity formula, schedule, final-payment adjustment | [loans-amortization.md](references/loans-amortization.md) |
| Asset depreciation | straight-line, declining balance, pro rata; rule cited | [depreciation.md](references/depreciation.md) |
| Currency conversion | rate with source and timestamp; conversion rounding | [currency.md](references/currency.md) |
| Any rule, rate or threshold | find, cite, date it | [official-sources.md](references/official-sources.md) |

---

## Critical Rules

1. **Never binary float for money** - `0.1 + 0.2` is `0.30000000000000004`. Amounts enter as strings or integer minor units; a `number` input is refused.
2. **Rounding mode and rounding step are stated and sourced** - decimal.js defaults to `ROUND_HALF_UP`, Python `decimal` to `ROUND_HALF_EVEN`; the same data gives different cents. The governing rule (law, contract, standard) decides, not the library default.
3. **Every entry balances and every total reconciles** - debits equal credits per entry, the trial balance totals `0.00`, split parts sum back to the whole.
4. **Rules are cited, never stored as facts** - a rate, threshold or deadline is written with source URL, retrieval date, jurisdiction and fiscal year. It is passed in as an input, not hard-coded as a constant that outlives the year.
5. **Every output carries "to be validated by a qualified accountant"** - the skill computes and shows its working; it gives no legal or tax advice.
6. **Examples are invented** - fictional company, fictional amounts; never real client data in files or tests.
7. **A negative control for every check** - an unbalanced entry must be refused, a wrong total must fail; a check that cannot fail proves nothing.

---

## Architecture

```
input (strings / minor units) -> rule (official source, dated, passed in) -> exact computation
  -> invariants (balance, sum-back, reconciliation) -> report + "to be validated by a qualified accountant"
```

Route order: Bun + decimal.js (or bigint cents, or dinero.js) first; Python stdlib `decimal` and `fractions` second and as an independent cross-check; uv is never needed here.

---

## Versions

Pinned versions:

```yaml
decimal.js: "10.6.0 (2025-07-06; npm; default rounding ROUND_HALF_UP, set it explicitly)"
big.js: "7.0.1 (2025-04-21)"
dinero.js: "2.0.2 (2026-03-13; integer minor units; currencies from dinero.js/currencies)"
bun: "1.4.5 (first runtime route)"
python-stdlib-decimal: "Python 3.9 stdlib (second route; default rounding ROUND_HALF_EVEN)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Money and rounding** | [money-decimal.md](references/money-decimal.md) | any amount arithmetic, allocation, choosing a library |
| **Double entry** | [double-entry.md](references/double-entry.md) | journals, trial balance, reconciliation |
| **Tax** | [tax-computation.md](references/tax-computation.md) | VAT, sales tax, line versus total rounding |
| **Loans** | [loans-amortization.md](references/loans-amortization.md) | payment, schedule, effective rate |
| **Depreciation** | [depreciation.md](references/depreciation.md) | straight-line, declining balance, pro rata |
| **Currency** | [currency.md](references/currency.md) | conversion, minor units, revaluation |
| **Official sources** | [official-sources.md](references/official-sources.md) | before using any rate or rule |

### Templates

| Template | When to Use |
|----------|-------------|
| [ledger-check-ts.md](references/templates/ledger-check-ts.md) | Bun: balance check, allocation, VAT policy, reconciliation |
| [ledger-check-py.md](references/templates/ledger-check-py.md) | Python 3.9 stdlib: same checks, independent cross-check |
| [loan-schedule-ts.md](references/templates/loan-schedule-ts.md) | Bun: annuity schedule with invariants |

---

## Quick Reference

```bash
bun add decimal.js@10.6.0     # exact decimals on Bun
bun ledger-check.ts           # code block of ledger-check-ts.md saved as a file
python3 -I ledger_check.py    # code block of ledger-check-py.md saved as a file (Python 3.9)
```

---

## Best Practices

### DO
- Keep amounts as strings or integer minor units from the input boundary to the output
- Print the rounding mode, the library and its version in every report
- Compute a second way (the other runtime route) before trusting a schedule or a total
- Quote the rule's wording and URL when a result depends on it

### DON'T
- Convert to `number` "just for the division" - divide in decimal with a stated precision
- Round each intermediate step unless the rule demands it; round where the rule says
- Hard-code a tax rate, a threshold or an exchange rate as a permanent constant
- Present a figure as final: it is for validation by a qualified accountant

---

## Related skills

- science-compute-verify
- science-numerics
- science-differential-testing
- $marketing-expert:marketing-measurement
- $laravel-expert:laravel-billing
- $laravel-expert:laravel-stripe-connect
