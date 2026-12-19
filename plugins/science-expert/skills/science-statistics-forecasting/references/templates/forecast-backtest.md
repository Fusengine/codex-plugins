---
name: forecast-backtest
description: Bun + TypeScript rolling-origin backtest of Holt-Winters against naive and seasonal-naive baselines, scored with MASE, with a noiseless known-answer test
keywords: backtest, rolling origin, holt-winters, MASE, seasonal naive, forecast
---

# Template: Forecast Backtest (Bun + TypeScript)

## Usage

Fit a model on the past only, forecast 12 steps ahead, score on what happened, move the origin forward, repeat. A model counts only if it beats the baselines on data it never saw. The Holt-Winters here is additive, with parameters chosen on a coarse grid by one-step squared error on the training window. Replace `makeSeries` with real data (never print or commit private data in examples).

MASE is scaled by the in-sample seasonal-naive error (lag 12); values below 1 beat that baseline. Hyndman and Koehler proposed MASE (https://en.wikipedia.org/wiki/Mean_absolute_scaled_error, Verified: 2026-12-17); that page describes the one-step naive scale, and the lag-m scale used here is the seasonal variant: say which one you use.

---

## `forecast-backtest.ts`

```ts
// forecast-backtest.ts - run: bun run forecast-backtest.ts
// Rolling-origin backtest: Holt-Winters (additive) against naive and seasonal-naive baselines,
// scored with MAE and MASE. Synthetic monthly series from a fixed seed; no dependency.
const M = 12; // season length

/** Seeded PRNG (mulberry32): the same seed gives the same series on every run. */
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

/** Standard normal draw (Box-Muller) from a uniform generator. */
export const gauss = (u: () => number): number => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());

export type Forecaster = (train: number[], horizon: number) => number[];

export const naive: Forecaster = (train, h) => new Array(h).fill(train[train.length - 1]);
export const seasonalNaive: Forecaster = (train, h) => Array.from({ length: h }, (_, i) => train[train.length - M + (i % M)]);

/** One pass of additive Holt-Winters; returns sum of squared one-step errors and the final state. */
function holtWinters(y: number[], alpha: number, beta: number, gamma: number) {
  const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
  const centre = mean(y.slice(0, M)); // mean of season 1 sits at index (M - 1) / 2
  let trend = (mean(y.slice(M, 2 * M)) - centre) / M;
  const season = y.slice(0, M).map((v, i) => v - (centre + trend * (i - (M - 1) / 2)));
  let level = centre + (trend * (M - 1)) / 2; // level at the last point of season 1
  let sse = 0;
  for (let t = M; t < y.length; t++) {
    const s = season[t % M];
    const err = y[t] - (level + trend + s);
    sse += err * err;
    const prev = level;
    level = alpha * (y[t] - s) + (1 - alpha) * (level + trend);
    trend = beta * (level - prev) + (1 - beta) * trend;
    season[t % M] = gamma * (y[t] - prev - trend) + (1 - gamma) * s;
  }
  return { sse, level, trend, season };
}

/** Holt-Winters with parameters chosen on a coarse grid by minimum one-step SSE on the training window only. */
export const holtWintersForecast: Forecaster = (train, h) => {
  let best: { sse: number; level: number; trend: number; season: number[] } | undefined;
  for (const a of [0.05, 0.2, 0.4, 0.6]) for (const b of [0.01, 0.05, 0.1, 0.2]) for (const g of [0.05, 0.2, 0.4, 0.6]) {
    const fit = holtWinters(train, a, b, g);
    if (!best || fit.sse < best.sse) best = fit;
  }
  const { level, trend, season } = best!;
  return Array.from({ length: h }, (_, i) => level + (i + 1) * trend + season[(train.length + i) % M]);
};

/** Mean absolute scaled error: MAE divided by the in-sample seasonal-naive MAE (lag M). Below 1 beats that baseline. */
export function mase(actual: number[], forecast: number[], train: number[]): number {
  const scale = train.slice(M).reduce((s, v, i) => s + Math.abs(v - train[i]), 0) / (train.length - M);
  return actual.reduce((s, v, i) => s + Math.abs(v - forecast[i]), 0) / actual.length / scale;
}

/** Rolling-origin evaluation: refit at each origin, forecast `horizon` ahead, score on data the model never saw. */
export function backtest(y: number[], model: Forecaster, firstOrigin: number, horizon: number, step: number): number {
  const scores: number[] = [];
  for (let o = firstOrigin; o + horizon <= y.length; o += step) {
    scores.push(mase(y.slice(o, o + horizon), model(y.slice(0, o), horizon), y.slice(0, o)));
  }
  return scores.reduce((s, v) => s + v, 0) / scores.length;
}

const makeSeries = (seed: number, noiseSd: number): number[] => {
  const u = mulberry32(seed);
  return Array.from({ length: 96 }, (_, t) => 100 + 0.8 * t + 15 * Math.sin((2 * Math.PI * t) / M) + noiseSd * gauss(u));
};

const noisy = makeSeries(42, 3);
const models: Array<[string, Forecaster]> = [["naive", naive], ["seasonal naive", seasonalNaive], ["holt-winters", holtWintersForecast]];
const result = new Map(models.map(([name, f]) => [name, backtest(noisy, f, 48, 12, 6)]));
for (const [name, v] of result) console.log(`${name.padEnd(16)} mean MASE over 7 origins: ${v.toFixed(3)}`);
const baseline = Math.min(result.get("naive")!, result.get("seasonal naive")!);
if (!(result.get("holt-winters")! < baseline)) throw new Error("holt-winters did not beat the best baseline");

// Known answer: on a noiseless trend + season series the fitted model must be (almost) exact.
const clean = makeSeries(1, 0);
const exactFit = backtest(clean, holtWintersForecast, 48, 12, 6);
console.log(`noiseless series, holt-winters mean MASE: ${exactFit.toExponential(2)}`);
if (!(exactFit < 0.02)) throw new Error("holt-winters should reproduce a noiseless trend + season");

// Reproducibility: same seed, same table.
if (backtest(makeSeries(42, 3), holtWintersForecast, 48, 12, 6) !== result.get("holt-winters")) throw new Error("not reproducible");
console.log("forecast-backtest: OK");
```

---

## Output (Bun 1.4.5, executed 2026-12-17)

```text
naive            mean MASE over 7 origins: 1.304
seasonal naive   mean MASE over 7 origins: 0.950
holt-winters     mean MASE over 7 origins: 0.255
noiseless series, holt-winters mean MASE: 3.14e-15
forecast-backtest: OK
```

On this seeded series Holt-Winters scores 0.255 against 0.950 (seasonal naive) and 1.304 (naive). The noiseless test caught a real bug while this template was written: the first version initialised the level at the middle of the first season instead of its end, and scored 0.108 on a series it should reproduce exactly; the fixed version scores 3.1e-15. Keep such a known-answer test next to every forecasting model.
