---
name: loading
description: Loading CSV, JSON, NDJSON and log exports on Bun or the Python standard library - encodings and byte order marks, a real CSV parser when fields are quoted, bun:sqlite and sqlite3 as a local query engine
when-to-use: The first step of any task on a user's file - before profiling, cleaning or modelling
keywords: csv, json, ndjson, logs, encoding, BOM, papaparse, csv-parse, bun:sqlite, sqlite3
related: schema-and-types.md, dataset-provenance.md, uv-tier.md
---

# Loading data

Verified: 2026-12-17 | Sources: https://bun.com/docs/runtime/sqlite, https://bun.com/docs/runtime/file-io (`text()`, `stream()`, `bytes()`), https://docs.python.org/3.9/library/csv.html, https://docs.python.org/3.9/library/sqlite3.html, npm registry (papaparse 5.7.2, csv-parse 7.0.3), BOM probe executed with bun 1.4.5 and python3 3.9.6.

## Order of operations

1. **Hash the file before anything else** and record it ([dataset-provenance.md](dataset-provenance.md)): every later figure refers to those bytes.
2. Read the raw bytes, decide the encoding, then parse. Never let a parser guess silently.
3. Count physical lines and parsed records separately; a difference means embedded newlines in quoted fields, a truncated file or a broken quote.
4. Assert the schema next ([schema-and-types.md](schema-and-types.md)), before any statistic.

## Encodings and byte order marks

| Runtime | Call | UTF-8 BOM |
|---------|------|-----------|
| Bun 1.4.5 | `await Bun.file(path).text()` | removed (probe: first code unit `0x61` for bytes `EF BB BF 61`) |
| python3 3.9.6 | `open(path, encoding="utf-8")` | kept as `"﻿"`, which corrupts the first header name |
| python3 3.9.6 | `open(path, encoding="utf-8-sig", newline="")` | removed |

Spreadsheet exports in Latin-1 or Windows-1252 decode as UTF-8 with replacement characters: count `�` after decoding and stop when it is non-zero, instead of profiling damaged text.

## CSV

- **Python**: `csv.reader` / `csv.DictReader` on a file opened with `newline=""` (the csv documentation requires it for quoted newlines to be read correctly).
- **Bun**: there is no CSV parser documented in the Bun runtime docs checked here; a `split(",")` is only valid when the file is known to contain no quotes, as in the template, which refuses any `"`. For real exports use a parser:

```bash
bun add --exact papaparse@5.7.2     # header + dynamic typing; types come from @types/papaparse (not checked)
bun add --exact csv-parse@7.0.3     # bundled types; sync and stream APIs
```

Both ran under Bun 1.4.5 in the research probe (2026-12-17). Turn off automatic typing when the schema must be asserted: a parser that turns `"007"` into `7` or `"2026-01-02"` into a date hides exactly what the profile must report.

## JSON and NDJSON

- A single JSON document: `JSON.parse(await Bun.file(p).text())` / `json.load(fh)`. Large numbers above 2^53 lose precision in JavaScript: keep identifiers as strings.
- NDJSON (one object per line): parse line by line, count lines that fail to parse as a drop reason (`bad_json`), never skip them silently.

## Log lines

Parse with one anchored regular expression per format, capture named fields, and count non-matching lines (`unparsed_line`). Report the share of unparsed lines with the profile; a high share means the pattern, not the data, is wrong. Timestamps in logs follow [time-and-timezones.md](time-and-timezones.md).

## A local SQL engine

`bun:sqlite` (`new Database(":memory:")`, `db.query(sql).all()`, `db.prepare`, `db.transaction`) and Python `sqlite3` give a second, independent route for counts, joins and aggregates: the template recomputes its profile there. SQLite is also the right place for joins too large to hold comfortably in arrays. DuckDB (`@duckdb/node-api` on npm, `duckdb` on PyPI) is an option for large columnar files; its native addon on Bun was not verified, so it stays outside the default route.

## Size

Read files that fit in memory whole; beyond that, stream line by line (Python iterates the file object; Bun reads `Bun.file(p).stream()`, not exercised in this skill's templates) and aggregate as you go. Never sample silently: a profile on a sample states the sampling rule and the seed.
