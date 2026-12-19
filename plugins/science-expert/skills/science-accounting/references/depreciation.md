---
name: depreciation
description: Straight-line and declining-balance depreciation with residual floor and pro rata first year; rules cited per jurisdiction, never stored
when-to-use: When an asset's depreciation charge or net book value must be computed or checked
keywords: depreciation, straight-line, declining balance, residual value, net book value, pro rata, useful life
priority: medium
related: money-decimal.md, official-sources.md, double-entry.md
---

# Depreciation

Verified: 2026-12-17 | Sources: methods are standard; figures computed on Bun 1.4.5 with decimal.js 10.6.0. Rule sources read 2026-12-17: IFRS IAS 16 summary https://www.ifrs.org/issued-standards/list-of-standards/ias-16-property-plant-and-equipment/ (principles for depreciation charges of property, plant and equipment), IRS Publication 946 (2025) https://www.irs.gov/publications/p946 (US tax depreciation, MACRS, Section 179). Useful lives, allowed methods and limits are jurisdiction and year specific and are not stored here.

**Load when:** computing a depreciation schedule, a pro rata first period or a net book value.

## Inputs that come from a rule, not from this file

Cost basis, residual (salvage) value, useful life, method, convention for the first period (full year, monthly, half-year) and any tax table. For a statutory or tax computation these come from the governing source and carry URL, retrieval date, jurisdiction and period. For an internal estimate, the assumption is labelled as an assumption.

## Methods (executed on an invented asset: cost 12000.00, residual 2000.00, life 5 years)

| Method | Rule | Result |
|--------|------|--------|
| Straight-line | (cost - residual) / life | 2000.00 per year |
| Straight-line, first year pro rata 9/12 | yearly charge x 9 / 12 | 1500.00 |
| Declining balance 40%, floored at residual | opening net book value x 40%, never below residual | y1 4800.00 (NBV 7200.00), y2 2880.00 (4320.00), y3 1728.00 (2592.00), y4 592.00 (2000.00), y5 0.00 |

The floor in year 4 is the classic trap: 40% of 2592.00 is 1036.80, but only 592.00 may be taken without going below the 2000.00 residual. A schedule that ignores the floor ends below residual.

## Invariants

1. Sum of charges equals cost minus residual, exactly (declining balance with the floor: 4800.00 + 2880.00 + 1728.00 + 592.00 = 10000.00, executed).
2. Net book value never goes below the residual.
3. Pro rata periods use an explicit day or month count taken from the convention in force.
4. Rounding is applied where the rule says (per period), and the last period absorbs the leftover cents so the totals close.

## Rounding

Round each period's charge to cents with the stated mode, track the unrounded opening value only if the rule demands it, and let the final period take `opening - residual`. Print the mode.

## Not covered

Impairment, revaluation, component depreciation, disposal gains and tax-specific tables (for example accelerated or bonus schemes) need the cited rule and an accountant's judgement. Computing the charge is the skill's part; deciding the policy is not.

Output carries "To be validated by a qualified accountant".
