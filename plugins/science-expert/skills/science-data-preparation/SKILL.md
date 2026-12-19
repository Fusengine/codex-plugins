---
name: science-data-preparation
description: Use when a user's own data must be loaded and made trustworthy before any analysis - CSV, JSON, NDJSON or log exports; schema assertion and types; timestamps, time zones and DST; missing values, duplicates and outlier flags; joins with key and row-count checks; exploratory profiles and data-quality reports; dataset provenance (file hash, rows, schema); pseudonymisation of user ids, emails and IP addresses - proven with Bun + bun:sqlite or the Python standard library, with pandas, polars and duckdb only as an optional uv tier. Not for database administration (devops-databases), ETL scheduling, statistical inference (science-statistics-forecasting) or models (science-ml-modelling).
---

<objective>
Turns a raw export into a table whose every row is accounted for: loaded with a known encoding,
checked against a declared schema, cleaned with one named reason per dropped row, profiled, and
recorded with its provenance (hash, rows, schema, date). Each step is proven by executed code: row
conservation, known-answer counts on planted defects, a second engine (SQLite) and a second language
(Python against Bun). This is the first stage of the data-scientist agent; detection, models and
reports build on its outputs and link to its provenance record.
</objective>

# Data Preparation

## Agent Workflow (mandatory)

Before touching a dataset, launch in parallel (single message, one `spawn_agent` call each; helpers only):

1. **explore-codebase** - find the data files, existing loaders, schemas and earlier quality reports
2. **research-expert** - re-check library versions and the format documentation of the export

Then confirm each library call with `mcp__context7__query-docs` (an MCP call, not a sub-agent). Detect the runtime (`command -v bun python3 uv`) per [runtime-detection.md](../science-compute-verify/references/runtime-detection.md). After writing files in a repo, run **sniper**.

---

## Overview

| Question | Method | Reference |
|----------|--------|-----------|
| How do I read this file without damaging it? | encoding, BOM, parser, line counts | [loading.md](references/loading.md) |
| Is the file what it claims to be? | declared schema, stop or drop with a reason | [schema-and-types.md](references/schema-and-types.md) |
| Are the timestamps real instants, in which zone? | strict parse, UTC, DST round trip | [time-and-timezones.md](references/time-and-timezones.md) |
| What is missing, repeated or extreme? | counts per reason, flags, no deletion | [missing-duplicates.md](references/missing-duplicates.md) |
| Did the join lose or invent rows? | key uniqueness, anti-join, fan-out | [joins.md](references/joins.md) |
| What does the table look like, and what can it not say? | profile, coverage, limits | [exploratory-profile.md](references/exploratory-profile.md) |
| Can someone re-run this on the same data? | hash, rows, schema, date | [dataset-provenance.md](references/dataset-provenance.md) |
| Who is in the data and what may leave the machine? | keyed pseudonyms, small cells | [privacy.md](references/privacy.md) |
| Table too big for the default routes | pandas, polars, duckdb if uv exists | [uv-tier.md](references/uv-tier.md) |

---

## Critical Rules

1. **Provenance first**: hash the bytes and record rows and schema before cleaning; every later figure names that hash.
2. **Schema declared, then asserted** on every row; inference is a proposal, not a schema.
3. **Every dropped row has one named reason**, and `rows_in == rows_kept + sum(dropped)` is asserted in code; a silent loss stops the script.
4. **Outliers are flagged, not deleted**; missing values are reported, then imputed on training data only (`science-ml-modelling`).
5. **Instants in UTC**, parsed strictly, with a round trip that rejects impossible dates and DST gaps.
6. **Identifiers pseudonymised with a keyed hash** right after loading; the key comes from the environment; raw exports never committed, never uploaded.
7. **Two routes agree before a figure is quoted**: SQLite recomputes counts and joins; the Python template matches the Bun one field by field.
8. **Bun first, `python3` stdlib second, uv last and optional**; never install uv; a pandas-only figure without uv is `not verified - needs uv for pandas`.

---

## Architecture

```
scratch/data/<task>.ts          # Bun: load + schema + clean + profile + SQLite cross-check
scratch/data/<task>.py          # python3 stdlib port, run with python3 -I, compares with the Bun report
scratch/data/quality_report_*.json   # counts per reason, profile, provenance fields
data/                           # the user's files: local, never committed; examples use synthetic data
```

Each script prints its counts, exits non-zero when a check fails, and ships a `--sabotage` negative control.

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (route A: bun:sqlite, Bun.file, Bun.CryptoHasher; executed here)"
python: "3.9.6 stdlib: csv, sqlite3, statistics, hmac, zoneinfo (route B, executed here)"
papaparse: "5.7.2 (npm, optional CSV parser; probed under Bun 1.4.5 in research, not used by the templates)"
csv-parse: "7.0.3 (npm, optional CSV parser; probed under Bun 1.4.5 in research, not used by the templates)"
pandas: "3.1.2 (optional uv tier, requires Python >=3.11, not executed here)"
polars: "2.2.0 (optional uv tier, requires Python >=3.11, not executed here)"
duckdb: "2.0.1 (optional uv tier, requires Python >=3.11.0, not executed here)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Loading** | [loading.md](references/loading.md) | encodings, CSV parsers, NDJSON, logs, SQLite |
| **Schema** | [schema-and-types.md](references/schema-and-types.md) | declared types, stop vs drop, schema drift |
| **Time** | [time-and-timezones.md](references/time-and-timezones.md) | UTC, offsets, DST gaps and overlaps, coverage |
| **Missing and duplicates** | [missing-duplicates.md](references/missing-duplicates.md) | missingness, duplicates, outlier flags |
| **Joins** | [joins.md](references/joins.md) | orphans, fan-out, as-of joins |
| **Profile** | [exploratory-profile.md](references/exploratory-profile.md) | what to report, correlation caveats, limits |
| **Provenance** | [dataset-provenance.md](references/dataset-provenance.md) | the record other skills link to |
| **Privacy** | [privacy.md](references/privacy.md) | HMAC pseudonyms, small cells, local only |
| **uv tier** | [uv-tier.md](references/uv-tier.md) | pandas snippet, not executed here |

### Templates

| Template | When to Use |
|----------|-------------|
| [profile-and-clean-ts.md](references/templates/profile-and-clean-ts.md) | Load, assert, clean, profile, SQLite cross-check, quality report (Bun) |
| [profile_clean-py.md](references/templates/profile_clean-py.md) | Same in the Python standard library, differential against the Bun report |

---

## Quick Reference

```bash
command -v bun python3 uv                    # route detection, never install what is missing
bun run profile-clean.ts                     # writes orders.csv and quality_report_ts.json
python3 -I profile_clean.py                  # same bytes, compares every report field
bun run profile-clean.ts --sabotage          # negative control: exits 1 on row conservation
```

---

## Best Practices

### DO
- Record `file_sha256`, `rows_in` and the schema before the first transformation
- Report dropped rows per reason and the order of the cleaning steps
- Recompute counts and joins in SQLite and in the second language
- Keep identifiers as strings and money as integer cents

### DON'T
- Let a parser type columns silently or guess a date format
- Delete outliers or impute with statistics from the whole table
- Join without checking key uniqueness and row counts
- Put raw identifiers, emails or IP addresses in a report, a log or a commit

---

## Related skills

- science-compute-verify
- science-statistics-forecasting
- science-differential-testing
- science-units-geodesy
- science-anomaly-detection
- science-ml-modelling
- science-data-reporting
- $devops-expert:devops-databases
- $typescript-expert:ts-runtime-bun
