---
name: classify-honest-ts
description: Bun + TypeScript churn classifier run under the full honest-evaluation protocol - group and time split, sealed test hash, leakage screen, tuning on validation, permutation control at exact chance, one test scoring with a bootstrap PR-AUC interval against the majority baseline
keywords: logistic regression, churn, group split, time split, sealed test set, leakage canary, permutation test, PR-AUC
---

# Template: Honest Classification (Bun + TypeScript)

## Usage

The six steps of [protocol.md](../protocol.md) in one script, on a fictional seeded churn table (1000 users x 6 months; 14% positives in the validation month, 12.5% in the test month). Needs [eval-core.ts](eval-core-ts.md) in the same folder. Replace `makeData` with the real table; keep every check. The script writes `classify-honest.out.json`, which the Python port [classify_honest-py.md](classify_honest-py.md) compares to 1e-9.

| Command | Expected |
|---------|----------|
| `bun run classify-honest.ts` | exit 0: the model beats the baseline with an interval |
| `bun run classify-honest.ts --canary` | exit 1: a feature built from the label is caught (negative control b) |
| `bun run classify-honest.ts --row-split` | exit 1: rows split at random put the same users on both sides (negative control c) |

Negative control (a), label permutation, runs inside the main command.

---

## `classify-honest.ts`

```ts
// classify-honest.ts - run: bun run classify-honest.ts [--canary | --row-split]   (needs eval-core.ts beside it)
// Churn classifier under the honest-evaluation protocol: group + time split, sealed test hash, majority
// baseline, fit on train only, tune on validation only, test scored once, PR-AUC with a bootstrap
// interval, negative controls. Fictional seeded data; no dependency.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { averagePrecision, bootstrapCi, chanceAp, fail, gauss, mulberry32, shuffle, sigmoid } from "./eval-core";

const SEED = 2026;
const MODE = process.argv[2] ?? "main"; // "--canary" injects a leak, "--row-split" splits rows instead of users

export type Row = { user: number; month: number; x: number[]; y: number };

/** 6 monthly rows per fictional user; a per-user propensity makes one user's rows alike (why groups matter). */
export function makeData(u: () => number, users: number, separable: boolean): Row[] {
  const rows: Row[] = [];
  for (let user = 0; user < users; user++) {
    const propensity = gauss(u);
    const basic = u() < 0.5 ? 1 : 0;
    const start = Math.floor(u() * 36);
    for (let month = 1; month <= 6; month++) {
      const tickets = Math.max(0, 1 + 0.8 * propensity + gauss(u));
      const logins = Math.max(0, 12 - 3 * propensity + 3 * gauss(u));
      const tenure = start + month;
      const z = -1.2 + 0.9 * tickets - 0.15 * logins - 0.04 * tenure + 0.6 * basic;
      const y = separable ? (z > 0 ? 1 : 0) : u() < sigmoid(z) ? 1 : 0;
      rows.push({ user, month, x: [tickets, logins, tenure, basic], y });
    }
  }
  return rows;
}

/** Group + time split: users 60/20/20; train months 1-4, validation month 5, test month 6. */
export function groupTimeSplit(rows: Row[], u: () => number, users: number): Row[][] {
  const order = shuffle(Array.from({ length: users }, (_, i) => i), u);
  const part = new Map(order.map((user, k) => [user, k < 0.6 * users ? 0 : k < 0.8 * users ? 1 : 2]));
  const pick = (p: number, keep: (m: number) => boolean) => rows.filter((r) => part.get(r.user) === p && keep(r.month));
  return [pick(0, (m) => m <= 4), pick(1, (m) => m === 5), pick(2, (m) => m === 6)];
}

/** SHA-256 of the test rows in a canonical text form: printed at split time, re-checked before scoring. */
export const rowHash = (rows: Row[]): string =>
  createHash("sha256").update(rows.map((r) => `${r.user},${r.month},${r.x.map((v) => v.toFixed(6)).join(",")},${r.y}\n`).join("")).digest("hex");

type Model = { mean: number[]; sd: number[]; w: number[]; b: number };
/** Logistic regression by full-batch gradient descent with L2; scaling is fitted here, on train only. */
export function fitLogistic(rows: Row[], lambda: number, steps = 200, rate = 1): Model {
  const d = rows[0].x.length, n = rows.length;
  const mean = Array.from({ length: d }, (_, j) => rows.reduce((a, r) => a + r.x[j], 0) / n);
  const sd = mean.map((m, j) => Math.sqrt(rows.reduce((a, r) => a + (r.x[j] - m) ** 2, 0) / n) || 1);
  const z = rows.map((r) => r.x.map((v, j) => (v - mean[j]) / sd[j]));
  const w = new Array(d).fill(0);
  let b = 0;
  for (let step = 0; step < steps; step++) {
    const gw = w.map((wj) => lambda * wj);
    let gb = 0;
    for (let i = 0; i < n; i++) {
      let t = b;
      for (let j = 0; j < d; j++) t += w[j] * z[i][j];
      const e = sigmoid(t) - rows[i].y;
      gb += e / n;
      for (let j = 0; j < d; j++) gw[j] += (e * z[i][j]) / n;
    }
    for (let j = 0; j < d; j++) w[j] -= rate * gw[j];
    b -= rate * gb;
  }
  return { mean, sd, w, b };
}
/** Probabilities for new rows, using the training mean and sd (never refitted on them). */
export const predict = (m: Model, rows: Row[]): number[] =>
  rows.map((r) => sigmoid(r.x.reduce((t, v, j) => t + (m.w[j] * (v - m.mean[j])) / m.sd[j], m.b)));

const ys = (rows: Row[]): number[] => rows.map((r) => r.y);

// Known answers: scikit-learn's documented AP example (0.83), separable data, generator signs.
if (Math.abs(averagePrecision([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]) - 5 / 6) > 1e-12) fail("AP known answer");
const sep = groupTimeSplit(makeData(mulberry32(7), 400, true), mulberry32(8), 400);
const sepModel = fitLogistic(sep[0], 0);
const sepAp = averagePrecision(ys(sep[1]), predict(sepModel, sep[1]));
const signs = sepModel.w.map(Math.sign).join(",");
console.log(`known answers: AP example 0.8333; separable validation AP ${sepAp.toFixed(4)}; coefficient signs ${signs} (expected 1,-1,-1,1)`);
if (sepAp < 0.99 || signs !== "1,-1,-1,1") fail("known-answer test");

// 1. Split before looking, then seal the test set; groups and time must not cross.
const USERS = 1000;
const rows = makeData(mulberry32(SEED), USERS, false);
if (MODE === "--canary") { const c = mulberry32(SEED + 1); for (const r of rows) r.x.push(r.y + 0.3 * gauss(c)); }
const [train, val, test] = MODE === "--row-split"
  ? (() => { const s = shuffle(rows, mulberry32(SEED + 2)); return [s.slice(0, 3600), s.slice(3600, 4800), s.slice(4800)]; })()
  : groupTimeSplit(rows, mulberry32(SEED + 2), USERS);
const sealed = rowHash(test);
console.log(`split: train ${train.length}, validation ${val.length}, test ${test.length}; sealed test sha256 ${sealed.slice(0, 16)}`);
const testUsers = new Set(test.map((r) => r.user));
const overlap = new Set(train.filter((r) => testUsers.has(r.user)).map((r) => r.user)).size;
if (overlap > 0) fail(`group overlap: ${overlap} users are in both train and test`);
if (Math.max(...train.map((r) => r.month)) >= Math.min(...test.map((r) => r.month))) fail("train is not before test");

// 2. Leakage screen on train: one feature alone ranking the label almost perfectly is a leak until explained.
const single = train[0].x.map((_, j) => Math.max(...[1, -1].map((sign) => averagePrecision(ys(train), train.map((r) => sign * r.x[j])))));
console.log(`single-feature train AP: ${single.map((v) => v.toFixed(3)).join(", ")}`);
if (single.some((v) => v > 0.9)) fail(`leakage canary: feature ${single.findIndex((v) => v > 0.9)} alone reaches AP > 0.9`);

// 3. Tune L2 on validation only.
let best = { lambda: 0, ap: -1, model: fitLogistic(train, 0) };
for (const lambda of [0, 0.01, 0.1, 1]) {
  const model = fitLogistic(train, lambda);
  const ap = averagePrecision(ys(val), predict(model, val));
  console.log(`  lambda ${lambda}: validation AP ${ap.toFixed(4)}`);
  if (ap > best.ap) best = { lambda, ap, model };
}

// 4. Negative control (a): permuted validation labels score at chance; the real ranking beats every permutation.
const valScores = predict(best.model, val);
const pu = mulberry32(SEED + 4);
const nulls = Array.from({ length: 200 }, () => averagePrecision(shuffle(ys(val), pu), valScores));
const nullMean = nulls.reduce((a, v) => a + v, 0) / nulls.length;
const positives = ys(val).reduce((a, v) => a + v, 0);
const chance = chanceAp(val.length, positives);
const pValue = (nulls.filter((v) => v >= best.ap).length + 1) / (nulls.length + 1);
console.log(`permuted labels: mean AP ${nullMean.toFixed(4)} vs exact chance ${chance.toFixed(4)} (positive rate ${(positives / val.length).toFixed(4)}); real ${best.ap.toFixed(4)}, p = ${pValue.toFixed(4)}`);
if (Math.abs(nullMean - chance) > 0.01) fail("permutation control not at chance: the metric or the pipeline is broken");
if (pValue > 0.01) fail("validation AP is not distinguishable from chance");

// 5. Test scored once, after the seal is re-checked; the majority baseline's AP is the positive rate.
if (rowHash(test) !== sealed) fail("test set changed after sealing");
const scores = predict(best.model, test);
const testAp = averagePrecision(ys(test), scores);
const base = ys(test).reduce((a, v) => a + v, 0) / test.length;
const ci = bootstrapCi(ys(test), scores, averagePrecision, mulberry32(SEED + 3));
const brier = scores.reduce((a, p, i) => a + (p - test[i].y) ** 2, 0) / test.length;
const brierBase = ys(test).reduce((a, v) => a + (base - v) ** 2, 0) / test.length;
console.log(`test (scored once): lambda ${best.lambda}, PR-AUC ${testAp.toFixed(4)}, 95% CI [${ci[0].toFixed(4)}, ${ci[1].toFixed(4)}]; baseline ${base.toFixed(4)}; Brier ${brier.toFixed(4)} vs ${brierBase.toFixed(4)}`);
if (ci[0] <= base) fail("model does not beat the majority baseline");
writeFileSync("classify-honest.out.json", JSON.stringify({ seed: SEED, sealed, lambda: best.lambda, w: best.model.w, b: best.model.b, valAp: best.ap, nullMean, testAp, ci, base, brier }));
console.log(`classify-honest: OK (seed ${SEED})`);
```

---

## Output (Bun 1.4.5, seed 2026, executed 2026-12-17)

```text
known answers: AP example 0.8333; separable validation AP 1.0000; coefficient signs 1,-1,-1,1 (expected 1,-1,-1,1)
split: train 2400, validation 200, test 200; sealed test sha256 24a44641c14fb598
single-feature train AP: 0.430, 0.328, 0.202, 0.146
  lambda 0: validation AP 0.3667
  lambda 0.01: validation AP 0.3656
  lambda 0.1: validation AP 0.3638
  lambda 1: validation AP 0.3703
permuted labels: mean AP 0.1642 vs exact chance 0.1611 (positive rate 0.1400); real 0.3703, p = 0.0050
test (scored once): lambda 1, PR-AUC 0.4892, 95% CI [0.3103, 0.6869]; baseline 0.1250; Brier 0.1032 vs 0.1094
classify-honest: OK (seed 2026)
```

`--canary` stops at the screen: `single-feature train AP: 0.430, 0.328, 0.202, 0.146, 0.953` then `FAIL: leakage canary: feature 4 alone reaches AP > 0.9`, exit 1. `--row-split` stops at the split: `FAIL: group overlap: 742 users are in both train and test`, exit 1.

Reading it: the interval [0.31, 0.69] is wide because the test month has 25 positives; it still excludes the 0.125 baseline. Validation chose `lambda 1`, which shrinks the probabilities: the Brier score barely beats the constant forecast (0.1032 against 0.1094), so the ranking is usable but the probabilities need recalibration before they drive a cost threshold ([calibration-thresholds.md](../calibration-thresholds.md)).
