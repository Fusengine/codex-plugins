---
name: tax-computation
description: VAT and sales-tax arithmetic - line versus total rounding, price-inclusive versus exclusive, how to take and cite the rate
when-to-use: When a tax amount is computed, checked or split across invoice lines
keywords: VAT, sales tax, rounding, line rounding, total rounding, gross to net, rate, jurisdiction
priority: high
related: money-decimal.md, official-sources.md, double-entry.md
---

# Tax Computation

Verified: 2026-12-17 | Sources: arithmetic computed on Bun 1.4.5 with decimal.js 10.6.0 (https://mikemcl.github.io/decimal.js/) and cross-checked in Python 3.9.6 `decimal`; the EU framework page https://taxation-customs.ec.europa.eu/taxation/vat/vat-directive_en (read 2026-12-17: the VAT Directive is the legal framework, transposed by each Member State). No rate or threshold is stated as a fact in this file: the 20% used below is an invented placeholder.

**Load when:** computing VAT, sales tax or a withholding on an amount or an invoice.

## The rate is an input, not a constant

A rate depends on jurisdiction, product category, date and sometimes the customer. Take it from the authority that publishes it ([official-sources.md](official-sources.md)), write it next to the result as `rate, source URL, retrieved <date>, jurisdiction, period`, and pass it into the function as a parameter. A rate hard-coded in source outlives its validity silently.

## Line rounding versus total rounding

The same invoice gives different tax depending on where rounding happens (executed, invented placeholder rate 20%, `ROUND_HALF_EVEN`):

| Invoice | Rounding policy | Tax |
|---------|-----------------|-----|
| 3 lines of 19.99 | round tax per line (3.998 to 4.00, three times) | 12.00 |
| 3 lines of 19.99 (net total 59.97) | round once on the total (11.994) | 11.99 |

Neither is "wrong": the governing rule says which one applies (and a rule may require one policy for one document type and another for another). State the policy in the output, apply it in one function, and make the journal entry use the amount the policy yields. If the document shows both per-line and total tax, check that they agree under the policy, and report the cent when they cannot.

## Price-inclusive (gross) to net

Net equals gross divided by (1 + rate); tax equals gross minus net, so the two parts always sum to the gross. Executed: gross 71.97 at 20% gives net 59.975, rounded to 59.98 under `ROUND_HALF_EVEN`, tax 11.99, and 59.98 + 11.99 = 71.97. Computing tax as `net * rate` from the rounded net instead can differ by a cent (executed: gross 1.05 gives net 0.88, tax 0.17 by subtraction but 0.18 by `net * rate`, so the parts would sum to 1.06): derive tax by subtraction when the gross is the legal fact.

## Checks to run

1. `net + tax = gross` exactly for every line and for the document.
2. Re-computation under the second policy is shown when the two differ, with the difference in cents.
3. A zero-rated or exempt line is a rate of `0` with its reason cited, not a missing line.
4. The same inputs through the Python route give the same cents ([ledger-check-py.md](templates/ledger-check-py.md)).

## Output

Show: inputs, rate with source and date, rounding mode and policy, each line, totals, and the line "To be validated by a qualified accountant". This skill computes; it does not decide whether a transaction is taxable.
