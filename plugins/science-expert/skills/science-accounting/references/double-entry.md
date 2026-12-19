---
name: double-entry
description: Double-entry journal invariants, trial balance check and bank reconciliation, each with a check that can fail
when-to-use: When journal entries are generated, imported or verified, or a ledger must be reconciled to a statement
keywords: double entry, journal, debit, credit, trial balance, reconciliation, ledger, rounding difference
priority: high
related: money-decimal.md, tax-computation.md, templates/ledger-check-ts.md
---

# Double Entry: Invariants and Checks

Verified: 2026-12-17 | Sources: invariants are bookkeeping fundamentals checked by execution in [ledger-check-ts.md](templates/ledger-check-ts.md) (Bun 1.4.5, decimal.js 10.6.0) and [ledger-check-py.md](templates/ledger-check-py.md) (Python 3.9.6 stdlib); chart-of-accounts and recognition rules vary by jurisdiction and framework and are not asserted here (see [official-sources.md](official-sources.md)).

**Load when:** generating, importing or checking journal entries; closing a period; reconciling.

## The invariants

| Invariant | Check | Failure it catches |
|-----------|-------|--------------------|
| Each entry balances | sum of debits equals sum of credits, to the cent | a missing line, a one-cent typo, a rounding leak |
| Trial balance totals zero | sum over accounts of (debit - credit) is `0.00` | an entry posted to one side only |
| Amounts are exact | amounts are strings or minor units, two decimals at most | float drift, hidden fractional cents |
| Split parts sum to the whole | allocation of a total reproduces it exactly | cents lost by dividing 100.00 by 3 |
| Ledger cash equals statement | ledger balance and statement balance agree after listing reconciling items | missing, duplicated or mistimed transactions |

## Entry shape

An entry has an id, a memo and lines of `{ account, debit, credit }`. One of debit or credit is `"0"` on a line. Keep the sign out of the amounts: a negative debit hides a credit and defeats the trial-balance check. Reversals post new lines on the opposite sides; they never edit a posted entry.

## Checks that can fail (negative controls)

Every check ships with a case that must be refused, otherwise a check that always passes looks identical to one that works. In the template, the sale `J-001` (bank 71.97 = sales 59.97 + VAT 12.00) balances and its copy with bank 71.98 is detected; the trial balance of the two valid entries totals `0.00`.

## Rounding differences

When a documented rule makes the posted amounts differ from the computed ones by cents (a tax computed per line against per total, see [tax-computation.md](tax-computation.md)), post the computed amounts the rule requires and show the difference as its own line. Do not push a difference into an arbitrary account to force the balance: the check exists to expose it.

## Reconciliation

1. Take the ledger balance of the cash account at the cut-off date.
2. Take the statement balance at the same date.
3. List reconciling items (transactions on one side only, with date and amount).
4. The ledger balance plus or minus the items must equal the statement balance, exactly.

In the executed example the ledger cash is 31.97 (sale 71.97 in, purchase 40.00 out) and the statement says 31.97, difference `0.00`. A nonzero difference is reported with its amount, never rounded away.

## What stays out

Account codes, recognition timing, consolidation, and the legal form of statements depend on the framework and jurisdiction. State the framework used, cite its source, and mark the result "to be validated by a qualified accountant".
