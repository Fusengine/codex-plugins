---
name: eval-core-ts
description: Shared Bun + TypeScript helpers of the modelling templates - seeded mulberry32 streams, Box-Muller, stable sigmoid, shuffle, non-interpolated average precision, exact chance AP, percentile bootstrap of a metric, failing exit
keywords: mulberry32, average precision, chance level, bootstrap, sigmoid, seeded shuffle
---

# Template: Evaluation Core (Bun + TypeScript)

## Usage

Save as `eval-core.ts` next to [classify-honest-ts.md](classify-honest-ts.md), [segment-kmeans-ts.md](segment-kmeans-ts.md) and [recommend-cooccurrence-ts.md](recommend-cooccurrence-ts.md); they import it. No dependency. The Python twin with the same draws is [eval_core-py.md](eval_core-py.md).

- `averagePrecision` follows the non-interpolated definition `AP = sum_n (R_n - R_{n-1}) P_n` of scikit-learn's `average_precision_score` (https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html, Verified: 2026-12-17); tied scores form one threshold, so a constant score gets exactly the positive rate. Known answer: the page's example `[0, 0, 1, 1]` / `[0.1, 0.4, 0.35, 0.8]` gives 0.83 (exactly 5/6), checked by `classify-honest.ts`.
- `chanceAp` is the exact expected AP of a random ranking; it is what "at chance" means for a permutation control, and it sits above the positive rate on small sets (0.1611 against 0.1400 for 200 rows, 28 positives).
- `bootstrapCi` applies the percentile bootstrap of [resampling.md](../../../science-statistics-forecasting/references/resampling.md) to a row-level metric; seeding, resample counts and limits are owned there. It uses the same quantile ranks as `bootstrapMeanCi` in [resample-inference.md](../../../science-statistics-forecasting/references/templates/resample-inference.md) (`floor(0.025 B)` and `ceil(0.975 B) - 1`, equal for B = 1000, 2000, 4000 and 9999), but resamples (label, score) pairs for any metric instead of one column for the mean. It is a copy on purpose: importing `resample-inference.ts` would run its coverage simulation and need `simple-statistics`, and each template must run on its own. `eval_core.py` `bootstrap_ci` is a third copy, covered by the Python differential test. A change to the method goes to resampling.md first, then to all copies (`bootstrapMeanCi`, `bootstrapCi`, `bootstrap_ci`).
- `sigmoid` never computes `exp` of a large positive number (stable form; see [conditioning-stability.md](../../../science-numerics/references/conditioning-stability.md)).

---

## `eval-core.ts`

```ts
// eval-core.ts - shared by classify-honest.ts, segment-kmeans.ts and recommend-cooccurrence.ts
// Seeded randomness, average precision, a metric bootstrap and a failing exit. No dependency.

/** Seeded PRNG (mulberry32); use one stream per purpose so a port can reproduce every draw. */
export function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal draw (Box-Muller) from a uniform stream. */
export const gauss = (u: () => number): number => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());

/** Stable logistic function: never evaluates exp of a large positive number. */
export const sigmoid = (z: number): number => (z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)));

/** Fisher-Yates shuffle with the given stream; returns a new array. */
export function shuffle<T>(xs: T[], u: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(u() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Average precision, not interpolated: sum over distinct thresholds of (R_n - R_{n-1}) * P_n. */
export function averagePrecision(y: number[], s: number[]): number {
  const idx = y.map((_, i) => i).sort((a, b) => s[b] - s[a]);
  const positives = y.reduce((a, v) => a + v, 0);
  let tp = 0, fp = 0, recall = 0, ap = 0;
  for (let k = 0; k < idx.length; k++) {
    if (y[idx[k]] === 1) tp++; else fp++;
    if (k + 1 < idx.length && s[idx[k + 1]] === s[idx[k]]) continue; // tied scores form one threshold
    ap += (tp / positives - recall) * (tp / (tp + fp));
    recall = tp / positives;
  }
  return ap;
}

/** Exact expected AP of a random ranking of N rows with P positives: (H_N + (P - 1) / (N - 1) * (N - H_N)) / N. */
export function chanceAp(n: number, positives: number): number {
  let h = 0;
  for (let i = 1; i <= n; i++) h += 1 / i;
  return (h + ((positives - 1) / (n - 1)) * (n - h)) / n;
}

/**
 * Percentile bootstrap of a row-level metric (rows resampled with replacement). Method, seeding and
 * limits are owned by science-statistics-forecasting (resampling.md); this only applies them to a metric.
 */
export function bootstrapCi(y: number[], s: number[], metric: (y: number[], s: number[]) => number, u: () => number, resamples = 2000): [number, number] {
  const stats: number[] = [];
  for (let k = 0; k < resamples; k++) {
    const pick = y.map(() => Math.floor(u() * y.length));
    stats.push(metric(pick.map((i) => y[i]), pick.map((i) => s[i])));
  }
  stats.sort((a, b) => a - b);
  return [stats[Math.floor(0.025 * resamples)], stats[Math.ceil(0.975 * resamples) - 1]];
}

/** Print the failed check and exit 1: a script that cannot prove its claim must not exit 0. */
export const fail = (msg: string): never => {
  console.log(`FAIL: ${msg}`);
  process.exit(1);
};
```

The chance formula follows from averaging, over a positive's uniformly random rank `r`, the expected precision at `r`: `(1 + (P - 1)(r - 1)/(N - 1)) / r`. Its use in `classify-honest.ts` is the executed check: the mean AP of 200 label permutations (0.1642) lands within 0.01 of it (0.1611).
