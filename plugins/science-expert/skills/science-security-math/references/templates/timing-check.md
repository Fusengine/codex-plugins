---
name: timing-check
description: Complete Bun + TypeScript dudect-style timing test - two input classes, random interleaving, Welch t-statistic, and a positive control that must flag a known-leaky comparison
keywords: bun, typescript, timing side channel, dudect, Welch t-test, constant time, positive control
---

# Template: two-class timing test (Bun + TypeScript)

## Usage

No dependency. Save the code block as `timing-check.ts` and run `bun timing-check.ts`. It times an early-exit comparison (known leaky) and an accumulating comparison on two input classes (secret differs at the first byte versus at the last byte), prints the Welch t-statistic and a verdict band, and exits 1 when the known-leaky function is not flagged (the test cannot be trusted on that machine).

Reading guide, limits and allowed claim wording: [constant-time.md](../constant-time.md). The verdict bands (|t| over 10, 4 to 10) are this template's own choices.

Executed 2026-12-17 on Bun 1.4.5, five runs: early-exit |t| 391 to 797 ("leak suspected", positive control passed, exit 0 every time); accumulating |t| 5.7, 8.2, 6.2, 33.8 and 8.8 (the last two runs were of the final code from this page: 33.8 gave "leak suspected", 8.8 "inconclusive"). The accumulating compare never looked flat: a small, repeatable class difference (about 0.5 to 0.8 ns per call) appeared, cause not established (candidates: JIT state, memory layout of the two guess buffers, timer granularity). Treat the result as "unstable, no claim", never as constant time.

## `timing-check.ts`

```ts
// timing-check.ts - dudect-style leakage test: two input classes, Welch t-test on batch timings.
// Usage: bun timing-check.ts      (prints t for an early-exit compare and an accumulating compare)
// A "no leak detected" result is NOT a proof of constant time: it only means this test saw nothing.

/** Early-exit comparison: stops at the first differing byte, so time depends on the data. */
function earlyExit(a: Uint8Array, b: Uint8Array): boolean {
	for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
	return true;
}

/** Accumulating comparison: always scans every byte; the intent is data-independent time. */
function accumulate(a: Uint8Array, b: Uint8Array): boolean {
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
	return diff === 0;
}

interface Stats {
	n: number;
	mean: number;
	m2: number;
}

/** Welford update, so no sample array is kept. */
function push(s: Stats, x: number): void {
	s.n++;
	const d = x - s.mean;
	s.mean += d / s.n;
	s.m2 += d * (x - s.mean);
}

/** Welch's t statistic for two independent samples. */
function welch(a: Stats, b: Stats): number {
	const va = a.m2 / (a.n - 1);
	const vb = b.m2 / (b.n - 1);
	return (a.mean - b.mean) / Math.sqrt(va / a.n + vb / b.n);
}

const SIZE = 64;
const BATCH = 2000;
const MEASUREMENTS = 3000;
const secret = new Uint8Array(SIZE).fill(7);
// Class 0 differs from the secret at the first byte, class 1 at the last byte.
const guesses = [0, SIZE - 1].map((at) => {
	const g = secret.slice();
	g[at] ^= 1;
	return g;
});

function measure(fn: (a: Uint8Array, b: Uint8Array) => boolean, cls: number): number {
	let sink = 0;
	const start = Bun.nanoseconds();
	for (let i = 0; i < BATCH; i++) sink += fn(secret, guesses[cls]) ? 1 : 0;
	const elapsed = Bun.nanoseconds() - start;
	if (sink > BATCH) throw new Error("unreachable: keeps the loop from being optimised away");
	return elapsed / BATCH;
}

function run(name: string, fn: (a: Uint8Array, b: Uint8Array) => boolean): number {
	for (let i = 0; i < 200; i++) measure(fn, i % 2); // warm-up so the JIT has settled
	const stats: Stats[] = [0, 1].map(() => ({ n: 0, mean: 0, m2: 0 }));
	for (let i = 0; i < MEASUREMENTS; i++) {
		const cls = Math.random() < 0.5 ? 0 : 1; // random interleaving, as dudect does
		push(stats[cls], measure(fn, cls));
	}
	const t = welch(stats[0], stats[1]);
	// Cutoffs are this template's own choices, not a standard: tune them and state them.
	const verdict = Math.abs(t) > 10 ? "leak suspected" : Math.abs(t) > 4 ? "inconclusive: repeat with more measurements" : "no leak detected by this test";
	console.log(`${name}: mean ns/call first-byte=${stats[0].mean.toFixed(1)} last-byte=${stats[1].mean.toFixed(1)} t=${t.toFixed(1)} -> ${verdict}`);
	return t;
}

const tEarly = run("earlyExit", earlyExit);
const tAcc = run("accumulate", accumulate);
// The test is trusted only if it flags the known-leaky function (positive control).
console.log(Math.abs(tEarly) > 10 ? "positive control passed: the known-leaky compare is flagged" : "positive control FAILED: test cannot be trusted here");
console.log(`accumulate |t| = ${Math.abs(tAcc).toFixed(1)} (measurement on this machine and runtime only; no general claim)`);
process.exit(Math.abs(tEarly) > 10 ? 0 : 1);
```

## Adapting

- Replace the two functions with the code under test; choose the two classes so they would differ if the code branched on the secret.
- Raise `MEASUREMENTS` before trusting an inconclusive band; keep the positive control.
- Do not write "constant time" in a report from this output; use the wording table in the reference.
