---
name: uv-tier
description: Optional uv tier for data preparation - pandas, polars and duckdb versions and one pandas cleaning snippet, never executed here, never a prerequisite
when-to-use: uv is already installed and a table is too large or too awkward for the Bun and standard-library routes
keywords: uv, pandas, polars, duckdb, PEP 723, not executed
related: loading.md
---

# Optional uv tier (data preparation)

Verified: 2026-12-17 | Sources: PyPI JSON read 2026-12-17 (table below); pandas mixed-offset parsing with `to_datetime(..., utc=True)`, https://pandas.pydata.org/docs/user_guide/io.html; uv scripts https://docs.astral.sh/uv/guides/scripts/.

## Rules

Generic uv rules (inline metadata, exact pins, lock file) are owned by [uv-pep723.md](../../science-compute-verify/references/uv-pep723.md); detection and the "never install" rule by [runtime-detection.md](../../science-compute-verify/references/runtime-detection.md).

1. `command -v uv` absent: use the templates of this skill (Bun, then Python standard library), or report `not verified - needs uv for pandas`. Never install uv.
2. The system `python3` here is 3.9.6, below every minimum in the table: declare `requires-python = ">=3.12"` and let uv supply the interpreter.
3. Everything below is **not executed here (no uv)**. Run it first, compare its counts with the Bun template on the same file, and only then quote a figure.

| Package | Version (PyPI) | requires_python | Use |
|---------|----------------|-----------------|-----|
| pandas | 3.1.2 | >=3.11 | dataframes, `read_csv`, `to_datetime` |
| polars | 2.2.0 | >=3.11 | large files, lazy scans |
| duckdb | 2.0.1 | >=3.11.0 | SQL over CSV and Parquet files |

## Same cleaning counts with pandas

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["pandas"]
# ///
# not executed: requires uv. Run in the folder where profile-clean.ts wrote orders.csv.
import pandas as pd

df = pd.read_csv("orders.csv", dtype=str, keep_default_na=False)   # strings only: no silent typing
dup = df.duplicated(keep="first")
df = df[~dup]
ts = pd.to_datetime(df["ordered_at"], utc=True, errors="coerce", format="ISO8601")
customers = set(pd.read_csv("customers.csv", dtype=str)["customer_id"])
bad_ts = ts.isna()
orphan = ~bad_ts & ~df["customer_id"].isin(customers)
print({"rows_in": len(dup), "duplicate": int(dup.sum()), "bad_timestamp": int(bad_ts.sum()),
       "orphan_customer": int(orphan.sum()), "rows_kept": int((~bad_ts & ~orphan).sum())})
# expected, from the executed templates: rows_in 211, duplicate 7, bad_timestamp 3, orphan_customer 1, rows_kept 200
```

The expected line comes from the executed Bun and Python templates, not from this block. If pandas reports a different `bad_timestamp` count, its parser accepted or rejected a value the strict parser did not: list those rows before choosing which rule is right.
