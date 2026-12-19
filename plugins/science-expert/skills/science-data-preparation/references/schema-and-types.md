---
name: schema-and-types
description: Declaring the expected schema of a dataset and asserting it - columns, types, nullability, domains, identifiers, money as integer cents - and deciding between stopping and dropping a row with a reason
when-to-use: Right after loading, before any cleaning or statistic, and whenever a new export of the same source arrives
keywords: schema, types, nullability, domain, identifiers, money, assertion, drop reason
related: loading.md, missing-duplicates.md, time-and-timezones.md
---

# Schema and types

Verified: 2026-12-17 | Sources: the two templates of this skill (executed 2026-12-17); money rules owned by [money-decimal.md](../../science-accounting/references/money-decimal.md).

## Write the schema first

Before reading values, write what each column must be. Inference from the data is a proposal to confirm, never the schema itself: the data cannot tell you that an empty `amount` is a defect rather than a free order.

| Column | Type | Nullable | Domain / pattern | On violation |
|--------|------|----------|------------------|--------------|
| `order_id` | string id | no | `^O\d{4}$`, unique | stop |
| `customer_id` | string id | no | key of `customers` | drop, reason `orphan_customer` |
| `ordered_at` | instant | no | ISO 8601 with offset | drop, reason `bad_timestamp` |
| `amount` | money (cents) | yes | `^\d+\.\d{2}$` | stop |
| `channel` | category | no | `web`, `app`, `store` | stop |

## Stop or drop

- **Stop** (exit non-zero) when the file breaks its contract in a way that makes every row suspect: wrong header, wrong field count, a value outside a closed domain, a quote where none is expected. Profiling a file that failed its contract produces confident nonsense.
- **Drop with a reason** when one row is bad and the others are not: a malformed timestamp, a key with no parent. Every dropped row increments exactly one named counter, so `rows_in == rows_kept + sum(dropped)` can be asserted (the templates' conservation check).
- **Keep and flag** what is unusual but valid: outliers, rare categories, missing optional values. Deletion is a modelling decision taken later, on training data only.

## Types that go wrong

| Value | Trap | Rule |
|-------|------|------|
| Identifiers (`007`, `00123`) | numeric parsing drops leading zeros; JavaScript numbers lose precision above 2^53 | keep identifiers as strings |
| Money | binary floating point (`0.1 + 0.2`) | parse to integer cents or a decimal type; never sum floats for a reported total ([money-decimal.md](../../science-accounting/references/money-decimal.md)) |
| Booleans | `yes`/`Y`/`1`/`true`/`TRUE` mixed in one column | map an explicit list; anything else is a schema violation |
| Categories | case and whitespace (`Web`, `web `) | normalise with a stated rule, report how many values changed |
| Decimal separators | `1.234,56` in European exports | detect per file, never per value |
| Timestamps | naive local times, mixed offsets, day-first dates | [time-and-timezones.md](time-and-timezones.md) |

## Assert in code, report in numbers

The schema lives in the script as constants (header, domains, patterns), checked on every row. The quality report states the counts per reason, not only "cleaned": a reader must be able to see that 3 of 211 rows were dropped for timestamps and decide whether that matters.

## Schema drift between exports

When the same source is loaded again, compare the new header and the per-column profile with the last report: a new column, a renamed one or a category that appears (or disappears) is reported before any result is updated. The `file_sha256` and schema fields of [dataset-provenance.md](dataset-provenance.md) make the comparison mechanical.
