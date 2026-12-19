---
name: dataset-provenance
description: The provenance record of a dataset (source, file hash, bytes, rows, schema, retrieval date, licence, cleaning counts) that every figure derived from it points to; the shared contract for the data-scientist skills
when-to-use: Loading any dataset, quoting any figure computed from one, or rechecking a result someone produced from data
keywords: provenance, sha256, dataset hash, row count, schema, retrieval date, licence, reproducibility
priority: critical
related: loading.md, privacy.md, schema-and-types.md
---

# Dataset provenance

Verified: 2026-12-17 | Sources: builds on [provenance-format.md](../../science-compute-verify/references/provenance-format.md) (the one-line format for a figure); values below produced by [profile-and-clean-ts.md](templates/profile-and-clean-ts.md) and [profile_clean-py.md](templates/profile_clean-py.md), executed 2026-12-17.

This page is the contract the other data skills link to (`science-anomaly-detection`, `science-ml-modelling`, `science-data-reporting`): a figure from data is traceable only if the data are.

## The record

Write it once per input file, at load time, before cleaning:

| Field | Content | Template value |
|-------|---------|----------------|
| `name` | file name as loaded | `orders.csv` |
| `source` | who exported it, from which system, or `synthetic: <generator and seed>` | `synthetic: makeData seed 2026 (MINSTD)` |
| `retrieved` | ISO date (and time zone) of the export or download | `2026-12-17` |
| `sha256` | hash of the exact bytes read | `9396a056066cc884d0a1dcb5fa3aecca757d088abdeba226a2221dd0ee5204b7` |
| `bytes` | file size | `9821` |
| `rows_in` | records parsed (header excluded) | `211` |
| `schema` | header and declared types ([schema-and-types.md](schema-and-types.md)) | `order_id,customer_id,ordered_at,amount,channel` |
| `licence` | for public data: licence and URL; for the user's data: `private, not redistributed` | `synthetic, none` |
| `cleaning` | rows kept and dropped per reason, cleaning order | `200 kept; duplicate 7, bad_timestamp 3, orphan_customer 1` |

As one line, extending the figure format:

```
dataset orders.csv = sha256 9396a056…5204b7, 9821 bytes, 211 rows, 200 kept — bun@1.4.5 — bun run profile-clean.ts — synthetic seed 2026 — 2026-12-17
```

## Rules

1. **Hash the bytes, not the parsed table**: the same file read with another encoding or parser must still be recognisable. Bun: `new Bun.CryptoHasher("sha256").update(bytes).digest("hex")`; Python: `hashlib.sha256(open(p, "rb").read()).hexdigest()`. The two templates produce the same hash for the same file.
2. **Every derived figure names its dataset hash** (short form, first 12 characters, is enough in a table; the full hash stays in the record).
3. **A new export is a new dataset**: different hash, new record, and the old results are not silently updated; schema drift is reported ([schema-and-types.md](schema-and-types.md)).
4. **Splits are part of provenance**: the split rule and the hash of the sealed test rows are recorded by the modelling protocol (`science-ml-modelling`, `references/protocol.md`), next to this record.
5. **Public datasets** are fetched from a stable URL and checked against a recorded checksum before use, or embedded when small. Example: UCI Iris `iris.data`, sha256 `6f608b71a7317216319b4d27b4d9bc84e6abd734eda7872b71a458569e2656c0`, 4,551 bytes, CC BY 4.0 (measured 2026-12-17; UCI notes that samples 35 and 38 differ from Fisher's article).
6. **Private data are never committed** and never copied into a report; the record holds the hash and counts, not the content ([privacy.md](privacy.md)).

## Rechecking a result from data

1. Hash the file at hand; compare with the record. Different hash: the result is not reproducible on these data, say so.
2. Re-run the producing command; compare `rows_in`, the drop counts and the figures.
3. A figure whose dataset has no record is reported `not verified — dataset provenance missing`.
