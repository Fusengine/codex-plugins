---
name: profile-and-clean-ts
description: Bun + TypeScript script that loads a seeded synthetic orders file, asserts its schema, cleans it with one reason per dropped row, profiles it, cross-checks the profile in bun:sqlite and writes a quality report
keywords: bun, bun:sqlite, csv, data quality, duplicates, timestamps, orphan key, row conservation, profile
---

# Template: Profile and Clean (Bun + TypeScript)

## Usage

Tier 1 of the runtime order ([runtime-detection.md](../../../science-compute-verify/references/runtime-detection.md)). No dependency: `bun:sqlite`, `Bun.file`, `Bun.write` and `Bun.CryptoHasher` are built in. The script writes its own input (200 clean orders, then 3 malformed timestamps, 1 orphan customer key and 7 duplicate rows, from a MINSTD generator with seed 2026), so the expected counts are known before the run. Replace `makeData` with your loader; keep the checks.

```bash
mkdir -p scratch/data && cd scratch/data
bun run profile-clean.ts             # exit 0, writes orders.csv, customers.csv, quality_report_ts.json
bun run profile-clean.ts --sabotage  # negative control: must exit 1 on the conservation check
```

The CSV split is deliberately naive and refuses quoted fields; for real exports use a parser ([loading.md](../loading.md)). Verified: 2026-12-17 | Sources: https://bun.com/docs/runtime/sqlite (`Database`, `query`, `prepare`, `transaction`), https://bun.com/docs/runtime/hashing (`Bun.CryptoHasher`, HMAC with a key).

---

## `profile-clean.ts`

```ts
// profile-clean.ts - run: bun run profile-clean.ts   (negative control: bun run profile-clean.ts --sabotage)
// Builds a seeded synthetic orders file with known defects, loads it, asserts the schema, cleans it
// with a reason per dropped row, profiles it, cross-checks the profile in bun:sqlite, writes a report.
import { Database } from "bun:sqlite";

const SABOTAGE = process.argv.includes("--sabotage"); // negative control: loses one row without a reason
const KEY = process.env.PSEUDONYM_KEY ?? "demo-key-not-secret"; // real runs: a secret key from the environment
const HEADER = "order_id,customer_id,ordered_at,amount,channel";
const CHANNELS = new Set(["web", "app", "store"]);
const pad = (n: number, w = 2): string => String(n).padStart(w, "0");

/** MINSTD (Park-Miller): integer-exact in JavaScript and Python, so both runtimes write the same bytes. */
function minstd(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 48271) % 2147483647);
}

/** Synthetic data: 200 clean orders, then 3 malformed dates, 1 orphan customer and 7 duplicate rows. */
export function makeData(seed = 2026): { orders: string; customers: string } {
  const next = minstd(seed);
  const customers = ["customer_id,country"];
  for (let c = 1; c <= 40; c++) customers.push(`C${pad(c, 3)},${["CH", "FR", "DE", "IT"][next() % 4]}`);
  const rows: string[] = [];
  for (let i = 1; i <= 200; i++) {
    const month = 1 + (next() % 12), day = 1 + (next() % 28), hour = next() % 24, minute = next() % 60;
    const zone = ["Z", "+01:00", "-05:00"][next() % 3];
    const cents = i === 60 || i === 160 ? 499900 : 500 + (next() % 20000); // two planted outliers
    const amount = i % 25 === 0 ? "" : `${Math.floor(cents / 100)}.${pad(cents % 100)}`; // 8 missing
    const customer = `C${pad(1 + (next() % 40), 3)}`, channel = ["web", "app", "store"][next() % 3];
    rows.push(`O${pad(i, 4)},${customer},2026-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00${zone},${amount},${channel}`);
  }
  ["2026-02-30T10:00:00Z", "14/03/2026 09:30", "2026-03-14T25:10:00Z"].forEach((bad, k) =>
    rows.push(`O${pad(201 + k, 4)},C001,${bad},10.00,web`));
  rows.push("O0204,C999,2026-05-02T08:15:00Z,42.00,app");
  for (const i of [3, 17, 42, 88, 101, 133, 199]) rows.push(rows[i - 1] as string);
  return { orders: [HEADER, ...rows].join("\n") + "\n", customers: customers.join("\n") + "\n" };
}

const STAMP = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(Z|[+-]\d{2}:\d{2})$/;
/** Strict ISO 8601 with offset to UTC epoch seconds; null when malformed or not a real instant (30 Feb, hour 25). */
export function parseUtc(text: string): number | null {
  const m = STAMP.exec(text);
  if (!m) return null;
  const [y, mo, d, h, mi, s] = m.slice(1, 7).map(Number) as [number, number, number, number, number, number];
  const back = new Date(Date.UTC(y, mo - 1, d, h, mi, s));
  if (back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d || back.getUTCHours() !== h || back.getUTCMinutes() !== mi) return null;
  const z = m[7] as string;
  const offset = z === "Z" ? 0 : (z[0] === "-" ? -1 : 1) * (Number(z.slice(1, 3)) * 60 + Number(z.slice(4)));
  return back.getTime() / 1000 - offset * 60;
}

const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b), k = s.length >> 1;
  return s.length % 2 ? (s[k] as number) : ((s[k - 1] as number) + (s[k] as number)) / 2;
};
const sha256 = (text: string): string => new Bun.CryptoHasher("sha256").update(text).digest("hex");
const pseudonym = (id: string): string => new Bun.CryptoHasher("sha256", KEY).update(id).digest("hex").slice(0, 12);

const data = makeData();
await Bun.write("orders.csv", data.orders);
await Bun.write("customers.csv", data.customers);
const text = await Bun.file("orders.csv").text();
const [header, ...lines] = text.trimEnd().split("\n");
if (header !== HEADER) throw new Error(`schema: header is "${header}"`);
const country = new Map(data.customers.trimEnd().split("\n").slice(1).map((l) => l.split(",") as [string, string]));

type Row = { id: string; customer: string; t: number; cents: number | null; channel: string };
const kept: Row[] = [], seen = new Set<string>(), orphans: string[] = [];
const dropped = { duplicate: 0, bad_timestamp: 0, orphan_customer: 0 };
for (const line of lines) {
  if (line.includes('"')) throw new Error("quoted field: use a real CSV parser (loading.md)");
  const f = line.split(",");
  if (f.length !== 5 || !/^(\d+\.\d{2})?$/.test(f[3] as string) || !CHANNELS.has(f[4] as string)) throw new Error(`schema: ${line}`);
  if (seen.has(line)) { dropped.duplicate++; continue; }
  seen.add(line);
  const [id, customer, stamp, amount, channel] = f as [string, string, string, string, string];
  const t = parseUtc(stamp);
  if (t === null) { dropped.bad_timestamp++; continue; }
  if (!country.has(customer)) { dropped.orphan_customer++; orphans.push(pseudonym(customer)); continue; }
  if (SABOTAGE && id === "O0011") continue; // the bug the conservation check must catch
  kept.push({ id, customer, t, cents: amount === "" ? null : Math.round(Number(amount) * 100), channel });
}
const rowsIn = lines.length, droppedTotal = dropped.duplicate + dropped.bad_timestamp + dropped.orphan_customer;
if (rowsIn !== kept.length + droppedTotal) {
  console.error(`conservation FAILED: rows_in ${rowsIn} != kept ${kept.length} + dropped ${droppedTotal}`);
  process.exit(1);
}

const cents = kept.flatMap((r) => (r.cents === null ? [] : [r.cents]));
const amounts = cents.map((c) => c / 100);
const mean = cents.reduce((a, b) => a + b, 0) / cents.length / 100;
const sd = Math.sqrt(amounts.reduce((a, x) => a + (x - mean) ** 2, 0) / (amounts.length - 1));
const medCents = median(cents), mad = median(cents.map((c) => Math.abs(c - medCents))), med = medCents / 100;
const outliers = cents.filter((c) => Math.abs((0.6745 * (c - medCents)) / mad) > 3.5).length; // flagged, never deleted
const count = (keys: string[]) => Object.fromEntries([...new Set(keys)].sort().map((k) => [k, keys.filter((x) => x === k).length]));
const times = kept.map((r) => r.t), tMin = Math.min(...times), tMax = Math.max(...times);
const report = {
  file_sha256: sha256(text), rows_in: rowsIn, rows_kept: kept.length, dropped, missing_amount: kept.length - cents.length,
  amount_mean: mean, amount_median: med, amount_sd: sd, outliers_flagged: outliers,
  channels: count(kept.map((r) => r.channel)), countries: count(kept.map((r) => country.get(r.customer) as string)),
  coverage_utc: [tMin, tMax], orphan_pseudonyms: orphans,
};

// Cross-check the profile with SQL on the same rows (a second route through a different engine).
const db = new Database(":memory:");
db.run("CREATE TABLE customers (customer_id TEXT PRIMARY KEY, country TEXT NOT NULL)");
db.run("CREATE TABLE orders (order_id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, t INTEGER, cents INTEGER, channel TEXT)");
for (const [id, c] of country) db.query("INSERT INTO customers VALUES (?1, ?2)").run(id, c);
const insert = db.prepare("INSERT INTO orders VALUES (?1, ?2, ?3, ?4, ?5)");
db.transaction(() => { for (const r of kept) insert.run(r.id, r.customer, r.t, r.cents, r.channel); })();
const sql = db.query("SELECT COUNT(*) AS n, COUNT(cents) AS n_amount, SUM(cents) AS total FROM orders").get() as { n: number; n_amount: number; total: number };
const byCountry = db.query("SELECT c.country AS k, COUNT(*) AS n FROM orders o JOIN customers c USING (customer_id) GROUP BY c.country ORDER BY c.country").all() as { k: string; n: number }[];
if (sql.n !== kept.length || sql.n_amount !== cents.length || Math.abs(sql.total / sql.n_amount / 100 - mean) > 1e-12) throw new Error("SQL cross-check failed");
if (JSON.stringify(Object.fromEntries(byCountry.map((r) => [r.k, r.n]))) !== JSON.stringify(report.countries)) throw new Error("join cross-check failed");

// Known answers: exactly the planted defects, missing values and outliers.
const expected = { duplicate: 7, bad_timestamp: 3, orphan_customer: 1 };
if (JSON.stringify(dropped) !== JSON.stringify(expected) || report.missing_amount !== 8 || outliers !== 2) throw new Error(`known answer failed: ${JSON.stringify(report)}`);
await Bun.write("quality_report_ts.json", JSON.stringify(report, null, 2));
console.log(`file_sha256 = ${report.file_sha256}`);
console.log(`rows_in ${rowsIn} = kept ${kept.length} + duplicate ${dropped.duplicate} + bad_timestamp ${dropped.bad_timestamp} + orphan_customer ${dropped.orphan_customer}`);
console.log(`missing_amount ${report.missing_amount}, outliers_flagged ${outliers}, mean ${mean}, median ${med}, sd ${sd.toFixed(6)}`);
console.log(`countries ${JSON.stringify(report.countries)}, coverage_utc ${new Date(tMin * 1000).toISOString()} .. ${new Date(tMax * 1000).toISOString()}`);
console.log(`orphan key (pseudonym) ${orphans.join(",")}; sqlite cross-check OK`);
console.log("profile-clean: OK");
```

---

## Output (bun 1.4.5, executed 2026-12-17)

```text
file_sha256 = 9396a056066cc884d0a1dcb5fa3aecca757d088abdeba226a2221dd0ee5204b7
rows_in 211 = kept 200 + duplicate 7 + bad_timestamp 3 + orphan_customer 1
missing_amount 8, outliers_flagged 2, mean 153.54588541666666, median 109.51, sd 502.135762
countries {"CH":60,"DE":68,"FR":50,"IT":22}, coverage_utc 2026-01-01T08:01:00.000Z .. 2026-12-25T16:51:00.000Z
orphan key (pseudonym) 0cb20c419e54; sqlite cross-check OK
profile-clean: OK
```

Negative control, `bun run profile-clean.ts --sabotage` (one row silently skipped, exit 1):

```text
conservation FAILED: rows_in 211 != kept 199 + dropped 11
```

## What the proof covers

- **Known answer**: exactly 7 duplicates, 3 bad timestamps (30 February, a day-first date, hour 25), 1 orphan key, 8 missing amounts and the 2 planted outliers; anything else stops the script.
- **Row conservation**: `rows_in == rows_kept + sum(dropped)`; the sabotage run proves the check fires.
- **Second engine**: count, non-null count, mean and per-country join counts recomputed in `bun:sqlite`.
- **Second language**: [profile_clean-py.md](profile_clean-py.md) rebuilds the same bytes (same `file_sha256`) and compares every report field.
- The orphan key is reported as a keyed pseudonym, never in clear ([privacy.md](../privacy.md)).
