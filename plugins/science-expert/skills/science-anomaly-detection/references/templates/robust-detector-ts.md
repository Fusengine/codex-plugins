---
name: robust-detector-ts
description: Bun + TypeScript seasonal robust detector - per-hour median baseline, modified z-score for spikes, robust CUSUM for level shifts, NIST known answers, alert budget on a clean week, shuffled-timestamp negative control
keywords: modified z-score, MAD, CUSUM, EWMA, seasonal baseline, alert budget, negative control
---

# Template: Robust Detector (Bun + TypeScript)

Copy into a scratch folder, `bun run robust-detector.ts`. No dependency. Replace the generator with real data (never print or commit private data). The detector learns a per-hour median profile on weeks 1-2. Week 3 is clean and checks the alert budget (control a). Week 4 is the sealed test, with 6 spikes of ±5 noise sd and a level shift of +2 sd. `--shuffle` breaks the time order of the fit window, and the seasonal known-answer check must then fail (control b, exit 1). Background: [robust-baselines.md](../robust-baselines.md), [change-detection.md](../change-detection.md).

```ts
// robust-detector.ts - run: bun run robust-detector.ts   (control: bun run robust-detector.ts --shuffle)
// Seasonal robust baseline (per-hour median) + modified z-score for spikes + robust CUSUM for level shifts.
// Synthetic hourly series from a fixed seed; no dependency. Exits non-zero when a check fails.
import { createHash } from "node:crypto";

const P = 24; // season length: hours per day
const WEEK = 7 * P;
const SEED = 7;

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
const gauss = (u: () => number): number => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());

/** Median of a copy of `a`. */
export const median = (a: number[]): number => {
	const s = [...a].sort((x, y) => x - y);
	const m = s.length >> 1;
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
/** Raw median absolute deviation (not scaled by 1.4826). */
export const mad = (a: number[]): number => {
	const m = median(a);
	return median(a.map((v) => Math.abs(v - m)));
};

/** Seasonal profile: median of the training values at each phase, and the MAD of the residuals. */
export function fitSeasonal(train: number[], period: number) {
	const profile = Array.from({ length: period }, (_, p) => median(train.filter((_, i) => i % period === p)));
	const resid = train.map((v, i) => v - profile[i % period]);
	return { profile, madResid: mad(resid) };
}

/** Modified z-score (Iglewicz and Hoaglin, NIST 1.3.5.17): 0.6745 (x - median) / MAD; label |M| > 3.5. */
export const modifiedZ = (residual: number, madResid: number): number => (0.6745 * residual) / madResid;

/** Tabular CUSUM (NIST 6.3.2.3): returns the indices where S_hi or S_lo exceeds h; resets after each alarm. */
export function cusum(x: number[], mu: number, k: number, h: number): number[] {
	let hi = 0;
	let lo = 0;
	const alarms: number[] = [];
	x.forEach((v, i) => {
		hi = Math.max(0, hi + v - mu - k);
		lo = Math.max(0, lo + mu - k - v);
		if (hi > h || lo > h) {
			alarms.push(i);
			hi = 0;
			lo = 0;
		}
	});
	return alarms;
}

/** EWMA statistic (NIST 6.3.2.4): EWMA_t = lambda Y_t + (1 - lambda) EWMA_{t-1}, starting at `start`. */
export const ewma = (y: number[], lambda: number, start: number): number[] =>
	y.reduce<number[]>((acc, v) => [...acc, lambda * v + (1 - lambda) * (acc.at(-1) ?? start)], []);

/** Fisher-Yates shuffle in place with a seeded generator. */
export function shuffle<T>(a: T[], rnd: () => number): T[] {
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rnd() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}
const sha256 = (rows: number[]): string => createHash("sha256").update(JSON.stringify(rows)).digest("hex").slice(0, 16);
function check(ok: boolean, what: string): void {
	if (!ok) {
		console.error(`FAILED: ${what}`);
		process.exit(1);
	}
}

// Known answers from the NIST handbook before trusting the code on our data.
const nistCusum = [324.925, 324.675, 324.725, 324.35, 325.35, 325.225, 324.125, 324.525, 325.225, 324.6, 324.625, 325.15, 328.325, 327.25, 327.825, 328.5, 326.675, 327.775, 326.875, 328.35];
check(cusum(nistCusum, 325, 0.3175, 4.1959)[0] === 13, "CUSUM first signal at group 14 (NIST 6.3.2.3)");
const nistEwma = ewma([52.0, 47.0, 53.0, 49.3, 50.1], 0.3, 50).map((v) => v.toFixed(2)).join(" ");
check(nistEwma === "50.60 49.52 50.56 50.18 50.16", `EWMA matches NIST 6.3.2.4 (${nistEwma})`);

// Synthetic series: 4 weeks hourly, daily season, noise sd 4. Weeks 1-2 fit, week 3 clean check, week 4 test.
const u = mulberry32(SEED);
const truth = (t: number): number => 100 + 30 * Math.sin((2 * Math.PI * t) / P);
const y = Array.from({ length: 4 * WEEK }, (_, t) => truth(t) + 4 * gauss(u));
const testStart = 3 * WEEK;
const spikes = [testStart + 10, testStart + 31, testStart + 52, testStart + 75, testStart + 90, testStart + 140];
for (const i of spikes) y[i] += i % 2 ? 20 : -20; // 5 noise sd, both signs
const shiftStart = testStart + 100;
for (let t = shiftStart; t < y.length; t++) y[t] += 8; // 2 noise sd level shift
const sealed = sha256(y.slice(testStart));
console.log(`seed ${SEED}, n ${y.length}, fit [0, ${2 * WEEK}), clean [${2 * WEEK}, ${testStart}), test [${testStart}, ${y.length}) sha256 ${sealed}`);

const shuffleControl = process.argv.includes("--shuffle");
const fitRows = y.slice(0, 2 * WEEK);
if (shuffleControl) shuffle(fitRows, mulberry32(99)); // control (b): destroys the time order
const { profile, madResid } = fitSeasonal(fitRows, P);

// Known-answer check of the seasonal baseline: the fitted profile must reproduce the generator's season.
const maxDev = Math.max(...profile.map((v, p) => Math.abs(v - truth(p))));
console.log(`seasonal profile max deviation from the generator: ${maxDev.toFixed(2)} (limit 6)`);
check(maxDev <= 6, "seasonal known-answer check (time order broken?)");
if (!shuffleControl) {
	const shuffled = shuffle([...fitRows], mulberry32(99));
	const shuffledDev = Math.max(...fitSeasonal(shuffled, P).profile.map((v, p) => Math.abs(v - truth(p))));
	console.log(`control (b) shuffled timestamps: max deviation ${shuffledDev.toFixed(2)} -> check fails as intended`);
	check(shuffledDev > 6, "control (b): the seasonal check must reject shuffled timestamps");
}

/** Run both detectors on a window; returns alert indices (absolute). */
function detect(from: number, to: number): number[] {
	const resid = y.slice(from, to).map((v, i) => v - profile[(from + i) % P]);
	const sigma = 1.4826 * madResid;
	const points = resid.flatMap((r, i) => (Math.abs(modifiedZ(r, madResid)) > 3.5 ? [from + i] : []));
	const clipped = resid.map((r) => Math.max(-4 * sigma, Math.min(4 * sigma, r))); // a lone spike cannot trip CUSUM
	const shifts = cusum(clipped, 0, 0.5 * sigma, 5 * sigma).map((i) => from + i); // Montgomery: k = delta/2, h = 4-5 sd
	return [...new Set([...points, ...shifts])].sort((a, b) => a - b);
}

const BUDGET_PER_DAY = 1;
const cleanAlerts = detect(2 * WEEK, testStart);
const cleanRate = cleanAlerts.length / 7;
console.log(`control (a) clean week: ${cleanAlerts.length} alerts = ${cleanRate.toFixed(2)}/day (budget ${BUDGET_PER_DAY}/day)`);
check(cleanRate <= BUDGET_PER_DAY, "alerts per day on clean data within budget");

const testAlerts = detect(testStart, y.length);
const spikeRecall = spikes.filter((i) => testAlerts.includes(i)).length / spikes.length;
const firstShiftAlarm = testAlerts.find((i) => i >= shiftStart && !spikes.includes(i));
const delay = firstShiftAlarm === undefined ? Infinity : firstShiftAlarm - shiftStart;
const truePos = testAlerts.filter((i) => spikes.includes(i) || i >= shiftStart).length;
console.log(`test week: ${testAlerts.length} alerts, spike recall ${spikeRecall.toFixed(2)}, shift detected after ${delay} h, precision ${(truePos / testAlerts.length).toFixed(2)}`);
check(spikeRecall >= 0.8, "spike recall >= 0.8");
check(delay <= 12, "level shift detected within 12 hours");
check(sha256(y.slice(testStart)) === sealed, "test week unchanged since it was sealed");
console.log("robust-detector: OK");
```

## Output (bun 1.4.5, seed 7, executed 2026-12-17)

```text
seed 7, n 672, fit [0, 336), clean [336, 504), test [504, 672) sha256 da2f0b67eb82d131
seasonal profile max deviation from the generator: 3.27 (limit 6)
control (b) shuffled timestamps: max deviation 44.41 -> check fails as intended
control (a) clean week: 4 alerts = 0.57/day (budget 1/day)
test week: 31 alerts, spike recall 1.00, shift detected after 3 h, precision 0.97
robust-detector: OK
```

`bun run robust-detector.ts --shuffle` prints `max deviation from the generator: 44.41` and then `FAILED: seasonal known-answer check (time order broken?)`, exit 1. The 31 test alerts are mostly CUSUM re-alarms during the shift, because the CUSUM resets after each alarm. In production, group them into one incident per episode before counting alerts per day. Both NIST examples are checked before the synthetic data: the CUSUM first signals at group 14, and the EWMA values match the handbook to 2 decimals.
