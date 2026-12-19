---
name: profile_clean-py
description: Python 3.9 standard-library port of the profile-and-clean template (csv, sqlite3, statistics, hmac) that rebuilds the same bytes and compares its quality report field by field with the Bun report
keywords: python stdlib, csv, sqlite3, data quality, differential test, row conservation, profile
---

# Template: Profile and Clean (Python standard library)

## Usage

Tier 2 of the runtime order ([runtime-detection.md](../../../science-compute-verify/references/runtime-detection.md)): no third-party package, Python 3.9+. Same generator (MINSTD, seed 2026), same cleaning rules, an independent implementation: `csv` instead of a string split, `datetime` construction instead of a `Date` round trip, `statistics.stdev` instead of a hand-written sum, `hmac` instead of `Bun.CryptoHasher`. Run it after the Bun template in the same folder and it becomes a differential test.

```bash
cd scratch/data
bun run profile-clean.ts && python3 -I profile_clean.py   # both exit 0; the second compares the reports
python3 -I profile_clean.py --sabotage                    # negative control: must exit 1
```

The checks use `assert`: never run this file with `python3 -O`, which strips them. Verified: 2026-12-17 | Sources: https://docs.python.org/3.9/library/csv.html, https://docs.python.org/3.9/library/sqlite3.html, https://docs.python.org/3.9/library/hmac.html, https://docs.python.org/3.9/library/statistics.html.

---

## `profile_clean.py`

```python
"""profile_clean.py - run: python3 -I profile_clean.py   (negative control: python3 -I profile_clean.py --sabotage)

Standard library only (Python 3.9+): the same seeded orders file as profile-clean.ts, loaded with csv,
cleaned with a reason per dropped row, profiled, cross-checked in sqlite3. When quality_report_ts.json
from the Bun template is present, the two reports must agree (differential test).
"""
import csv
import hashlib
import hmac
import json
import os
import re
import sqlite3
import statistics as st
import sys
from datetime import datetime, timedelta, timezone

SABOTAGE = "--sabotage" in sys.argv
KEY = os.environ.get("PSEUDONYM_KEY", "demo-key-not-secret")
HEADER = ["order_id", "customer_id", "ordered_at", "amount", "channel"]


def minstd(seed):
    """MINSTD (Park-Miller), identical to the Bun template, so both write the same bytes."""
    state = [seed]

    def nxt():
        state[0] = state[0] * 48271 % 2147483647
        return state[0]
    return nxt


def make_data(seed=2026):
    """200 clean orders, then 3 malformed dates, 1 orphan customer and 7 duplicate rows."""
    nxt = minstd(seed)
    customers = ["customer_id,country"] + [
        "C%03d,%s" % (c, ["CH", "FR", "DE", "IT"][nxt() % 4]) for c in range(1, 41)]
    rows = []
    for i in range(1, 201):
        month, day, hour, minute = 1 + nxt() % 12, 1 + nxt() % 28, nxt() % 24, nxt() % 60
        zone = ["Z", "+01:00", "-05:00"][nxt() % 3]
        cents = 499900 if i in (60, 160) else 500 + nxt() % 20000
        amount = "" if i % 25 == 0 else "%d.%02d" % (cents // 100, cents % 100)
        customer, channel = "C%03d" % (1 + nxt() % 40), ["web", "app", "store"][nxt() % 3]
        rows.append("O%04d,%s,2026-%02d-%02dT%02d:%02d:00%s,%s,%s" % (i, customer, month, day, hour, minute, zone, amount, channel))
    for k, bad in enumerate(["2026-02-30T10:00:00Z", "14/03/2026 09:30", "2026-03-14T25:10:00Z"]):
        rows.append("O%04d,C001,%s,10.00,web" % (201 + k, bad))
    rows.append("O0204,C999,2026-05-02T08:15:00Z,42.00,app")
    rows += [rows[i - 1] for i in (3, 17, 42, 88, 101, 133, 199)]
    return "\n".join([",".join(HEADER)] + rows) + "\n", "\n".join(customers) + "\n"


STAMP = re.compile(r"(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(Z|[+-]\d{2}:\d{2})")


def parse_utc(text):
    """Strict ISO 8601 with offset to UTC epoch seconds; None when malformed or not a real instant."""
    m = STAMP.fullmatch(text)
    if not m:
        return None
    z = m.group(7)
    offset = 0 if z == "Z" else (-1 if z[0] == "-" else 1) * (int(z[1:3]) * 60 + int(z[4:]))
    try:
        return int(datetime(*map(int, m.groups()[:6]), tzinfo=timezone(timedelta(minutes=offset))).timestamp())
    except ValueError:  # 30 February, hour 25
        return None


orders_text, customers_text = make_data()
with open("orders.csv", "w", newline="") as fh:
    fh.write(orders_text)
with open("orders.csv", "rb") as fh:
    file_sha256 = hashlib.sha256(fh.read()).hexdigest()
country = dict(line.split(",") for line in customers_text.strip().split("\n")[1:])
with open("orders.csv", newline="") as fh:
    reader = csv.reader(fh)
    if next(reader) != HEADER:
        sys.exit("schema: unexpected header")
    lines = list(reader)

kept, seen, orphans = [], set(), []
dropped = {"duplicate": 0, "bad_timestamp": 0, "orphan_customer": 0}
for f in lines:
    if len(f) != 5 or not re.fullmatch(r"(\d+\.\d{2})?", f[3]) or f[4] not in {"web", "app", "store"}:
        sys.exit("schema: %r" % (f,))
    if tuple(f) in seen:
        dropped["duplicate"] += 1
        continue
    seen.add(tuple(f))
    oid, customer, stamp, amount, channel = f
    t = parse_utc(stamp)
    if t is None:
        dropped["bad_timestamp"] += 1
        continue
    if customer not in country:
        dropped["orphan_customer"] += 1
        orphans.append(hmac.new(KEY.encode(), customer.encode(), hashlib.sha256).hexdigest()[:12])
        continue
    if SABOTAGE and oid == "O0011":
        continue  # the bug the conservation check must catch
    cents = None if amount == "" else int(amount.replace(".", ""))
    kept.append((oid, customer, t, cents, channel))
rows_in = len(lines)
if rows_in != len(kept) + sum(dropped.values()):
    sys.exit("conservation FAILED: rows_in %d != kept %d + dropped %d" % (rows_in, len(kept), sum(dropped.values())))

cents = [r[3] for r in kept if r[3] is not None]
amounts = [c / 100 for c in cents]
mean = sum(cents) / len(cents) / 100
med_cents = st.median(cents)
mad = st.median([abs(c - med_cents) for c in cents])
outliers = sum(1 for c in cents if abs(0.6745 * (c - med_cents) / mad) > 3.5)


def count(keys):
    return {k: keys.count(k) for k in sorted(set(keys))}


report = {
    "file_sha256": file_sha256, "rows_in": rows_in, "rows_kept": len(kept), "dropped": dropped,
    "missing_amount": len(kept) - len(cents), "amount_mean": mean, "amount_median": med_cents / 100,
    "amount_sd": st.stdev(amounts), "outliers_flagged": outliers,
    "channels": count([r[4] for r in kept]), "countries": count([country[r[1]] for r in kept]),
    "coverage_utc": [min(r[2] for r in kept), max(r[2] for r in kept)], "orphan_pseudonyms": orphans,
}

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE customers (customer_id TEXT PRIMARY KEY, country TEXT NOT NULL)")
db.execute("CREATE TABLE orders (order_id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, t INTEGER, cents INTEGER, channel TEXT)")
db.executemany("INSERT INTO customers VALUES (?, ?)", country.items())
db.executemany("INSERT INTO orders VALUES (?, ?, ?, ?, ?)", kept)
n, n_amount, total = db.execute("SELECT COUNT(*), COUNT(cents), SUM(cents) FROM orders").fetchone()
by_country = dict(db.execute("SELECT c.country, COUNT(*) FROM orders o JOIN customers c USING (customer_id) GROUP BY c.country"))
assert n == len(kept) and n_amount == len(cents) and abs(total / n_amount / 100 - mean) <= 1e-12, "SQL cross-check"
assert by_country == report["countries"], "join cross-check"

assert dropped == {"duplicate": 7, "bad_timestamp": 3, "orphan_customer": 1}, dropped
assert report["missing_amount"] == 8 and outliers == 2, report
with open("quality_report_py.json", "w") as fh:
    json.dump(report, fh, indent=2)

if os.path.exists("quality_report_ts.json"):  # differential against the Bun template
    with open("quality_report_ts.json") as fh:
        ts = json.load(fh)
    for k, v in report.items():
        close = isinstance(v, float) and abs(v - ts[k]) <= 1e-12
        assert close or v == ts[k], "differential failed on %s: py %r vs ts %r" % (k, v, ts[k])
    print("differential vs quality_report_ts.json: %d fields agree" % len(report))
print("file_sha256 = %s" % file_sha256)
print("rows_in %d = kept %d + duplicate %d + bad_timestamp %d + orphan_customer %d" % (
    rows_in, len(kept), dropped["duplicate"], dropped["bad_timestamp"], dropped["orphan_customer"]))
print("missing_amount %d, outliers_flagged %d, mean %r, median %r, sd %.6f" % (
    report["missing_amount"], outliers, mean, report["amount_median"], report["amount_sd"]))
print("profile_clean: OK")
```

---

## Output (python3 3.9.6, executed 2026-12-17)

```text
differential vs quality_report_ts.json: 13 fields agree
file_sha256 = 9396a056066cc884d0a1dcb5fa3aecca757d088abdeba226a2221dd0ee5204b7
rows_in 211 = kept 200 + duplicate 7 + bad_timestamp 3 + orphan_customer 1
missing_amount 8, outliers_flagged 2, mean 153.54588541666666, median 109.51, sd 502.135762
profile_clean: OK
```

Negative controls: `--sabotage` exits 1 with `conservation FAILED: rows_in 211 != kept 199 + dropped 11`; a Bun report with one count edited (duplicate 6 instead of 7) exits 1 with `AssertionError: differential failed on dropped`.

Same `file_sha256` in both runtimes means both read the same bytes; every count, the mean, the median and the pseudonym are equal, and the sample standard deviation agrees within 1e-12 (the two runtimes sum in a different order). Report both provenance lines ([provenance-format.md](../../../science-compute-verify/references/provenance-format.md)).
