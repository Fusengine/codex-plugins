---
name: currency
description: Currency conversion with a sourced, timestamped rate, minor units per currency, conversion rounding, and round-trip loss
when-to-use: When an amount is converted between currencies or a foreign-currency balance is revalued
keywords: exchange rate, conversion, minor units, ISO 4217, ECB reference rate, rounding, round trip, revaluation
priority: medium
related: money-decimal.md, official-sources.md, double-entry.md
---

# Currency Conversion

Verified: 2026-12-17 | Sources: ECB euro foreign exchange reference rates page https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html (read 2026-12-17: rates published about 16:00 CET each working day; the ECB states they are for information and that using them for transactions is strongly discouraged); SIX, Secretariat of the Maintenance Agency for ISO 4217 https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html (read 2026-12-17). Figures computed on Bun 1.4.5 with decimal.js 10.6.0; the rate 0.9213 is invented.

**Load when:** converting an amount, valuing a foreign balance or comparing amounts across currencies.

## A rate is a fact with a source, a time and a direction

Record `base, quote, rate, source URL, publication timestamp, retrieved date`. A rate quoted as "1 base = r quote" is not the inverse of the opposite pair at the same precision: store the rate that was published and use its direction, not `1 / other`. Which rate applies (spot at the transaction date, period average, closing rate) is set by the governing policy or standard; cite it. A reference rate published for information is not a rate at which a transaction can be executed.

## Minor units differ per currency

The number of decimal places is currency-specific (ISO 4217 defines it; SIX maintains the standard). Rounding a converted amount to 2 places is wrong for a currency with 0 or 3 minor digits. Take the exponent from the currency table, not from a constant `2`. dinero.js 2.0.2 carries it in each currency object from `dinero.js/currencies` (executed: USD exponent 2, JPY 0, BHD 3).

## Rounding and round-trip loss (executed)

| Step | Value |
|------|-------|
| Convert 1234.56 at 0.9213, round to cents | 1137.40 |
| Convert it back at the same rate | 1234.56 |
| Convert 250.25 at 0.9213 | 230.56 |
| Convert 230.56 back at the same rate | 250.26 |

A round trip is not an identity: 250.25 came back as 250.26. Never "convert back" to recover an original amount; keep the original amount and currency next to every converted figure.

## Line versus total conversion

Converting each line then summing can differ from converting the total (executed: three lines of 0.60 at 0.9213 give 0.55 each, sum 1.65; converting the 1.80 total gives 1.66). As with tax, the rule or the document type fixes which policy applies; state it and keep the one-cent difference visible.

## Checks

1. The rate record has source, timestamp and direction.
2. Result digits match the target currency's exponent.
3. Original and converted amounts are both kept; the report shows the rate used.
4. Converted line items and converted total are compared under the stated policy.

Output carries "To be validated by a qualified accountant".
