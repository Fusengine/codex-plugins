---
name: segment-kmeans-ts
description: Bun + TypeScript RFM customer segmentation with k-means++ and restarts, k chosen by silhouette, checked against planted segments with the adjusted Rand index, across seeds, and on structureless data as a negative control
keywords: k-means++, RFM, segmentation, silhouette, adjusted Rand index, stability, restarts
---

# Template: Customer Segmentation (Bun + TypeScript)

## Usage

Groups customers by recency, frequency and monetary value, then proves three things before a segment is named: the method finds segments that are really there (planted data, ARI), the answer does not depend on the seed, and it does not invent segments in noise. Needs [eval-core.ts](eval-core-ts.md) beside it. Run: `bun run segment-kmeans.ts`. Background: [clustering-segmentation.md](../clustering-segmentation.md).

The adjusted Rand index follows scikit-learn's definition and examples (https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_rand_score.html, Verified: 2026-12-17: identical partitions 1.0, `[0, 0, 1, 2]` against `[0, 0, 1, 1]` 0.57, `[0, 0, 1, 1]` against `[0, 1, 0, 1]` -0.5); the script checks all three before anything else.

---

## `segment-kmeans.ts`

```ts
// segment-kmeans.ts - run: bun run segment-kmeans.ts   (needs eval-core.ts beside it)
// RFM customer segmentation with k-means++ and restarts; k chosen by silhouette; checked against
// 3 planted segments (adjusted Rand index), across seeds (stability) and on structureless data
// (negative control: no segments must be reported). Fictional seeded data; no dependency.
import { fail, gauss, mulberry32 } from "./eval-core";

const SEED = 2026;
const dist2 = (a: number[], b: number[]): number => a.reduce((s, v, j) => s + (v - b[j]) ** 2, 0);

/** Planted segments (recency days, orders per year, average basket): loyal, lapsing, new big spenders. */
export function makeRfm(u: () => number, perSegment = 150): { x: number[][]; truth: number[] } {
  const centres = [[10, 24, 80], [120, 6, 60], [25, 3, 200]];
  const spread = [[5, 4, 15], [25, 2, 15], [10, 1.5, 40]];
  const x: number[][] = [], truth: number[] = [];
  centres.forEach((c, k) => {
    for (let i = 0; i < perSegment; i++) {
      x.push(c.map((m, j) => Math.max(0, m + spread[k][j] * gauss(u))));
      truth.push(k);
    }
  });
  return { x, truth };
}

/** z-score per column, so days and currency weigh the same in the distance. */
export function standardise(x: number[][]): number[][] {
  const n = x.length;
  const mean = x[0].map((_, j) => x.reduce((s, r) => s + r[j], 0) / n);
  const sd = mean.map((m, j) => Math.sqrt(x.reduce((s, r) => s + (r[j] - m) ** 2, 0) / n) || 1);
  return x.map((r) => r.map((v, j) => (v - mean[j]) / sd[j]));
}

/** k-means++ seeding (each next centre drawn with probability proportional to squared distance), then Lloyd. */
export function kmeansOnce(x: number[][], k: number, u: () => number): { labels: number[]; inertia: number } {
  const centres = [x[Math.floor(u() * x.length)]];
  while (centres.length < k) {
    const d = x.map((p) => Math.min(...centres.map((c) => dist2(p, c))));
    let r = u() * d.reduce((s, v) => s + v, 0);
    let i = 0;
    while (i < x.length - 1 && (r -= d[i]) > 0) i++;
    centres.push(x[i]);
  }
  let labels = new Array(x.length).fill(-1);
  for (let iter = 0; iter < 100; iter++) {
    const next = x.map((p) => centres.reduce((best, c, j) => (dist2(p, c) < dist2(p, centres[best]) ? j : best), 0));
    if (next.every((l, i) => l === labels[i])) break;
    labels = next;
    for (let j = 0; j < k; j++) {
      const members = x.filter((_, i) => labels[i] === j);
      if (members.length) centres[j] = members[0].map((_, c) => members.reduce((s, m) => s + m[c], 0) / members.length);
    }
  }
  return { labels, inertia: x.reduce((s, p, i) => s + dist2(p, centres[labels[i]]), 0) };
}

/** Best of several k-means++ runs by inertia (a single run can stop in a poor local minimum). */
export const kmeans = (x: number[][], k: number, u: () => number, restarts = 10) =>
  Array.from({ length: restarts }, () => kmeansOnce(x, k, u)).reduce((a, b) => (b.inertia < a.inertia ? b : a));

/** Mean silhouette: (b - a) / max(a, b) per point, a = own-cluster mean distance, b = nearest other cluster. */
export function silhouette(x: number[][], labels: number[]): number {
  const k = Math.max(...labels) + 1;
  return x.reduce((total, p, i) => {
    const sum = new Array(k).fill(0), count = new Array(k).fill(0);
    x.forEach((q, j) => { if (j !== i) { sum[labels[j]] += Math.sqrt(dist2(p, q)); count[labels[j]]++; } });
    const a = count[labels[i]] ? sum[labels[i]] / count[labels[i]] : 0;
    const b = Math.min(...sum.map((s, c) => (c === labels[i] || !count[c] ? Infinity : s / count[c])));
    return total + (count[labels[i]] ? (b - a) / Math.max(a, b) : 0);
  }, 0) / x.length;
}

/** Adjusted Rand index (Hubert and Arabie): 1 for identical partitions up to renaming, about 0 for random. */
export function adjustedRand(a: number[], b: number[]): number {
  const c2 = (n: number): number => (n * (n - 1)) / 2;
  const cell = new Map<string, number>(), ra = new Map<number, number>(), rb = new Map<number, number>();
  a.forEach((v, i) => {
    cell.set(`${v},${b[i]}`, (cell.get(`${v},${b[i]}`) ?? 0) + 1);
    ra.set(v, (ra.get(v) ?? 0) + 1);
    rb.set(b[i], (rb.get(b[i]) ?? 0) + 1);
  });
  const index = [...cell.values()].reduce((s, n) => s + c2(n), 0);
  const sa = [...ra.values()].reduce((s, n) => s + c2(n), 0), sb = [...rb.values()].reduce((s, n) => s + c2(n), 0);
  const expected = (sa * sb) / c2(a.length), max = (sa + sb) / 2;
  return max === expected ? 1 : (index - expected) / (max - expected);
}

/** k in 2..6 with the highest silhouette, and that silhouette. */
const chooseK = (x: number[][], u: () => number) =>
  [2, 3, 4, 5, 6].map((k) => ({ k, s: silhouette(x, kmeans(x, k, u).labels) })).reduce((a, b) => (b.s > a.s ? b : a));

// Known answers: scikit-learn's documented adjusted_rand_score examples.
const known = [adjustedRand([0, 0, 1, 1], [1, 1, 0, 0]), adjustedRand([0, 0, 1, 2], [0, 0, 1, 1]), adjustedRand([0, 0, 1, 1], [0, 1, 0, 1])];
console.log(`known answers: ARI ${known.map((v) => v.toFixed(4)).join(", ")} (expected 1, 0.57, -0.5)`);
if (Math.abs(known[0] - 1) > 1e-12 || Math.abs(known[1] - 4 / 7) > 1e-12 || Math.abs(known[2] + 0.5) > 1e-12) fail("ARI known answers");

// 1. Planted data: k is recovered, segments match the truth.
const { x: raw, truth } = makeRfm(mulberry32(SEED));
const x = standardise(raw);
const picked = chooseK(x, mulberry32(SEED + 1));
const ref = kmeans(x, picked.k, mulberry32(SEED + 2));
const ari = adjustedRand(truth, ref.labels);
console.log(`planted: n ${x.length}, chosen k ${picked.k} (silhouette ${picked.s.toFixed(3)}), inertia ${ref.inertia.toFixed(2)}, ARI vs planted ${ari.toFixed(4)}`);
if (picked.k !== 3 || ari < 0.9) fail("planted segments not recovered");

// 2. Stability: 10 other seeds must give the same partition.
const stab = Array.from({ length: 10 }, (_, s) => adjustedRand(ref.labels, kmeans(x, 3, mulberry32(100 + s)).labels));
console.log(`stability over 10 seeds: min ARI ${Math.min(...stab).toFixed(4)}`);
if (Math.min(...stab) < 0.95) fail("segments change with the seed");

// 3. Negative control: uniform data in the same box has no segments; its best silhouette stays low.
const box = raw[0].map((_, j) => [Math.min(...raw.map((r) => r[j])), Math.max(...raw.map((r) => r[j]))]);
const nu = mulberry32(SEED + 3);
const noise = standardise(raw.map(() => box.map(([lo, hi]) => lo + (hi - lo) * nu())));
const none = chooseK(noise, mulberry32(SEED + 4));
console.log(`structureless control: best k ${none.k}, silhouette ${none.s.toFixed(3)} (verdict threshold 0.5)`);
if (none.s >= 0.5) fail("the threshold would report segments in noise");
if (picked.s < 0.5) fail("planted data below the segment threshold");
console.log(`segment-kmeans: OK (seed ${SEED})`);
```

---

## Output (Bun 1.4.5, seed 2026, executed 2026-12-17)

```text
known answers: ARI 1.0000, 0.5714, -0.5000 (expected 1, 0.57, -0.5)
planted: n 450, chosen k 3 (silhouette 0.765), inertia 125.09, ARI vs planted 1.0000
stability over 10 seeds: min ARI 1.0000
structureless control: best k 6, silhouette 0.302 (verdict threshold 0.5)
segment-kmeans: OK (seed 2026)
```

Reading it: on noise, k-means still returns 6 tidy-looking groups; only the silhouette (0.302 against 0.765) and the threshold set before the run stop it from being reported as segments. The planted segments here are well separated (ARI 1.0); on real data expect less, and report the ARI across seeds rather than one run. The 0.5 threshold is this template's choice, stated before the run; state yours the same way.
