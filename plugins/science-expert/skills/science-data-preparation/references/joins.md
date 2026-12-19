---
name: joins
description: Joining tables without losing or inventing rows - key uniqueness before the join, orphan keys by anti-join, row-count conservation, fan-out checks, with SQL that runs in bun:sqlite and sqlite3
when-to-use: Combining two sources (orders and customers, logins and accounts, events and devices) before a profile or a model
keywords: join, foreign key, anti-join, orphan, fan-out, row conservation, sqlite
related: missing-duplicates.md, schema-and-types.md, loading.md
---

# Joins

Verified: 2026-12-17 | Sources: SQLite `SELECT` and join syntax https://www.sqlite.org/lang_select.html; the templates of this skill run the join and its checks in `bun:sqlite` and `sqlite3` (executed 2026-12-17).

## Four checks around every join

| Check | Before / after | Expectation | Template result |
|-------|----------------|-------------|-----------------|
| Key unique on the "one" side | before | `COUNT(*) = COUNT(DISTINCT key)` | `customers.customer_id` is a `PRIMARY KEY` |
| Orphans on the "many" side | before | anti-join count, reported with a reason | 1 orphan (`C999`, reported as a pseudonym) |
| Row conservation | after | an inner many-to-one join keeps exactly the non-orphan rows | 200 rows before and after |
| Fan-out | after | no row of the left table appears twice | `order_id` stays unique (`PRIMARY KEY`) |

A many-to-many join multiplies rows: totals and means computed after it are wrong without any error message. If a join is meant to be many-to-one, assert it.

## SQL (runs unchanged in both engines)

```sql
-- keys that would be lost by an inner join
SELECT o.customer_id, COUNT(*) AS n
FROM orders o LEFT JOIN customers c ON c.customer_id = o.customer_id
WHERE c.customer_id IS NULL
GROUP BY o.customer_id;

-- uniqueness of the key on the "one" side
SELECT COUNT(*) AS rows, COUNT(DISTINCT customer_id) AS keys FROM customers;

-- fan-out after the join: must return no row
SELECT o.order_id, COUNT(*) FROM orders o JOIN customers c USING (customer_id)
GROUP BY o.order_id HAVING COUNT(*) > 1;
```

Bun: `db.query(sql).all()` from `bun:sqlite`; Python: `db.execute(sql).fetchall()` from `sqlite3`. Run in `sqlite3` (python3 3.9.6, 2026-12-17) on the template's `orders.csv` with the orphan row kept: orphans `[('C999', 1)]`, uniqueness `(40, 40)`, fan-out `[]`.

## Orphans are a finding

An orphan key means the parent table is incomplete, stale (exported at a different time) or the key changed format. Report the count and its share, keep the identifiers out of the report ([privacy.md](privacy.md)), and decide explicitly: drop (templates, reason `orphan_customer`), keep with an `unknown` parent, or stop when the share is large.

## Joining on time

Joining an event to the attribute valid at that time (price list, user plan, IP-to-location table) needs an "as of" rule: the latest record with `valid_from <= event_time`. A plain join on the key uses today's attribute for last year's events, which leaks the future into features. Write the rule in SQL with a correlated subquery or a window function, and test it on an event exactly at a boundary.

## Matching keys that differ in form

Trim, case-fold and zero-pad identifiers with one stated rule, applied to both sides, and report how many keys changed. Never join on free text (names, addresses) without saying so; fuzzy matching gives a match rate and an error rate, both to report.
