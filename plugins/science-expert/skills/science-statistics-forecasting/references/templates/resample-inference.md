---
name: resample-inference
description: Bun + TypeScript bootstrap interval, permutation test and effect size with a seeded generator, validated by a coverage simulation
keywords: bootstrap, permutation test, cohen d, coverage simulation, seeded PRNG
---

# Template: Resampling Inference (Bun + TypeScript)

## Usage

Interval for a mean, test for a difference of two groups and effect size, with no distribution table. The script proves itself: it repeats the experiment 400 times on data with a known true mean and counts how often the interval covers it. Install once: `bun add simple-statistics` (8.0.0 on npm, checked 2026-12-17); it is used only to cross-check `mean` and the sample standard deviation. Record the seed (`2026` here) with every result.

`bootstrapMeanCi` is the reference for the percentile rule. Its one copy, `bootstrapCi` in [eval-core-ts.md](../../../science-ml-modelling/references/templates/eval-core-ts.md), uses the same quantile ranks for a paired model metric. Change both together.

---

## `resample-inference.ts`

```ts
// resample-inference.ts - run: bun add simple-statistics && bun run resample-inference.ts
// Bootstrap interval, permutation test and effect size without any distribution table,
// checked by simulation: a 95% interval must cover the truth about 95% of the time.
import { mean, sampleStandardDeviation } from "simple-statistics";

/** Seeded PRNG (mulberry32): record the seed with every result. */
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

const gauss = (u: () => number): number => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
const avg = (xs: number[]): number => xs.reduce((s, v) => s + v, 0) / xs.length;

/** Percentile bootstrap interval for the mean: resample with replacement, take the empirical quantiles. */
export function bootstrapMeanCi(xs: number[], u: () => number, resamples = 2000, level = 0.95): [number, number] {
  const means = Array.from({ length: resamples }, () => avg(Array.from(xs, () => xs[Math.floor(u() * xs.length)]))).sort((a, b) => a - b);
  const lo = Math.floor(((1 - level) / 2) * resamples);
  const hi = Math.ceil((1 - (1 - level) / 2) * resamples) - 1;
  return [means[lo], means[hi]];
}

/** Two-sided permutation test for a difference of means; the +1 keeps the p-value away from exactly 0. */
export function permutationP(a: number[], b: number[], u: () => number, permutations = 5000): number {
  const observed = Math.abs(avg(a) - avg(b));
  const pool = [...a, ...b];
  let extreme = 0;
  for (let k = 0; k < permutations; k++) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(u() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    if (Math.abs(avg(pool.slice(0, a.length)) - avg(pool.slice(a.length))) >= observed) extreme++;
  }
  return (extreme + 1) / (permutations + 1);
}

/** Cohen's d with the pooled sample standard deviation: the effect size to report next to any p-value. */
export function cohensD(a: number[], b: number[]): number {
  const pooled = Math.sqrt(((a.length - 1) * sampleStandardDeviation(a) ** 2 + (b.length - 1) * sampleStandardDeviation(b) ** 2) / (a.length + b.length - 2));
  return (mean(a) - mean(b)) / pooled;
}

const u = mulberry32(2026);
const sample = (n: number, mu: number, sd: number): number[] => Array.from({ length: n }, () => mu + sd * gauss(u));

// 1. Coverage check by simulation: true mean 10, n = 30, 400 repeated experiments.
let covered = 0;
const experiments = 400;
for (let k = 0; k < experiments; k++) {
  const [lo, hi] = bootstrapMeanCi(sample(30, 10, 2), u, 1000);
  if (lo <= 10 && 10 <= hi) covered++;
}
console.log(`bootstrap 95% interval covered the true mean in ${covered}/${experiments} experiments (${((100 * covered) / experiments).toFixed(1)}%)`);
if (covered / experiments < 0.91 || covered / experiments > 0.99) throw new Error("coverage far from 95%");

// 2. Permutation test: no difference must not be flagged, a one-sd shift must be.
const same = permutationP(sample(40, 5, 1), sample(40, 5, 1), u);
const a = sample(40, 6, 1);
const b = sample(40, 5, 1);
const shifted = permutationP(a, b, u);
console.log(`same distribution p=${same.toFixed(3)}; shifted by 1 sd p=${shifted.toFixed(4)}; Cohen d=${cohensD(a, b).toFixed(2)}`);
if (shifted > 0.01 || same < 0.01) throw new Error("permutation test did not separate the two cases");

// 3. Agreement with an independent implementation and with the textbook formula.
const x = sample(50, 0, 1);
if (Math.abs(mean(x) - avg(x)) > 1e-12) throw new Error("mean differs from simple-statistics");
const [lo, hi] = bootstrapMeanCi(x, u, 4000);
const half = (1.959963984540054 * sampleStandardDeviation(x)) / Math.sqrt(x.length);
console.log(`bootstrap [${lo.toFixed(3)}, ${hi.toFixed(3)}] vs normal approximation [${(mean(x) - half).toFixed(3)}, ${(mean(x) + half).toFixed(3)}]`);
if (Math.abs(lo - (mean(x) - half)) > 0.06 || Math.abs(hi - (mean(x) + half)) > 0.06) throw new Error("bootstrap and normal interval disagree");
console.log("resample-inference: OK");
```

---

## Output (Bun 1.4.5, executed 2026-12-17)

```text
bootstrap 95% interval covered the true mean in 372/400 experiments (93.0%)
same distribution p=0.965; shifted by 1 sd p=0.0002; Cohen d=1.10
bootstrap [-0.216, 0.238] vs normal approximation [-0.227, 0.244]
resample-inference: OK
```

Coverage is 93.0%, not 95%: the percentile bootstrap undercovers at n = 30, which is why the check accepts 91-99% and why a small sample deserves a t-based or Bayesian interval instead. The shifted case gives p = 0.0002 and Cohen d = 1.10; the identical case gives p = 0.965.
