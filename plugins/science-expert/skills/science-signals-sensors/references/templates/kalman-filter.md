---
name: kalman-filter
description: Linear Kalman filter (constant-velocity model) in TypeScript, validated against simulated ground truth, a closed-form steady state and an NEES consistency test
keywords: Kalman filter, constant velocity, process noise, NEES, consistency, steady state, Joseph form
---

# Template: Linear Kalman Filter with Ground-Truth Validation (Bun, no dependencies)

## Usage

Copy the block into `kalman.ts` and run `bun kalman.ts`. The npm `kalman-filter` package is stale (2.3.0, 2023), so the filter is written here (2 states, 1 measurement, about 30 lines) and validated three ways, because a Kalman filter that runs is not a Kalman filter that is right:

1. **Ground truth**: a simulator with known noise generates truth and measurements; the filter's position error must beat the raw measurement error.
2. **Closed form**: for the scalar random-walk case the steady-state gain has an exact formula; the code must converge to it.
3. **Consistency (NEES)**: the normalized estimation error squared averages the state dimension (2) when `Q` and `R` match reality; a mean far from 2 means the filter is over- or under-confident.

Model: state `[position (m), velocity (m/s)]`, white acceleration noise `sigma_a` (m/s^2), position measurement noise `sigma_r` (m), step `dt` (s). Executed 2026-12-17 on Bun 1.4.5, output under "Measured result".

---

## `kalman.ts`

```ts
let seed = 2026; // seeded PRNG (mulberry32) + Box-Muller: failures are reproducible
const uni = (): number => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296;
};
const gauss = (): number => Math.sqrt(-2 * Math.log(uni())) * Math.cos(2 * Math.PI * uni());

const dt = 0.1; // s
const sigmaA = 0.5; // m/s^2, process (acceleration) noise
const sigmaR = 2; // m, measurement noise

type P2 = [number, number, number]; // symmetric covariance [p00, p01, p11]

/** One predict + update step; returns the new state and covariance (Joseph form keeps P symmetric positive). */
function kfStep(x: [number, number], P: P2, z: number): { x: [number, number]; P: P2 } {
	const q = sigmaA * sigmaA;
	// Predict: F = [[1, dt], [0, 1]], Q = q [[dt^4/4, dt^3/2], [dt^3/2, dt^2]]
	const xp: [number, number] = [x[0] + dt * x[1], x[1]];
	const p00 = P[0] + 2 * dt * P[1] + dt * dt * P[2] + (q * dt ** 4) / 4;
	const p01 = P[1] + dt * P[2] + (q * dt ** 3) / 2;
	const p11 = P[2] + q * dt * dt;
	// Update with H = [1, 0]
	const S = p00 + sigmaR * sigmaR;
	const k0 = p00 / S;
	const k1 = p01 / S;
	const y = z - xp[0];
	const a = 1 - k0; // (I - K H) = [[a, 0], [-k1, 1]]
	const n00 = a * a * p00 + k0 * k0 * sigmaR * sigmaR;
	const n01 = a * (p01 - k1 * p00) + k0 * k1 * sigmaR * sigmaR;
	const n11 = p11 - 2 * k1 * p01 + k1 * k1 * p00 + k1 * k1 * sigmaR * sigmaR;
	return { x: [xp[0] + k0 * y, xp[1] + k1 * y], P: [n00, n01, n11] };
}

// 1 + 3. Monte Carlo: truth from the same model the filter assumes, then RMSE and NEES.
const runs = 300;
const steps = 200;
const burn = 50;
let seFilter = 0;
let seRaw = 0;
let neesSum = 0;
let count = 0;
for (let r = 0; r < runs; r++) {
	let truth: [number, number] = [0, 1];
	let x: [number, number] = [0, 0];
	let P: P2 = [100, 0, 25]; // vague prior
	for (let k = 0; k < steps; k++) {
		const a = sigmaA * gauss();
		truth = [truth[0] + dt * truth[1] + 0.5 * a * dt * dt, truth[1] + a * dt];
		const z = truth[0] + sigmaR * gauss();
		({ x, P } = kfStep(x, P, z));
		if (k < burn) continue;
		seFilter += (x[0] - truth[0]) ** 2;
		seRaw += (z - truth[0]) ** 2;
		const e0 = x[0] - truth[0];
		const e1 = x[1] - truth[1];
		const det = P[0] * P[2] - P[1] * P[1];
		neesSum += (P[2] * e0 * e0 - 2 * P[1] * e0 * e1 + P[0] * e1 * e1) / det; // e' P^-1 e
		count++;
	}
}
const rmseFilter = Math.sqrt(seFilter / count);
const rmseRaw = Math.sqrt(seRaw / count);
const anees = neesSum / count;

// 2. Closed form, scalar random walk x+ = x + w (var Q), z = x + v (var R): steady-state prior
//    P- = (Q + sqrt(Q^2 + 4 Q R)) / 2 and gain K = P- / (P- + R).
const Q = 0.04;
const R = 4;
let p = 10;
let gain = 0;
for (let i = 0; i < 500; i++) {
	const pm = p + Q;
	gain = pm / (pm + R);
	p = (1 - gain) * pm;
}
const pmExact = (Q + Math.sqrt(Q * Q + 4 * Q * R)) / 2;
const gainExact = pmExact / (pmExact + R);

console.log(`position RMSE: raw measurement ${rmseRaw.toFixed(3)} m, Kalman ${rmseFilter.toFixed(3)} m`);
console.log(`mean NEES over ${count} samples: ${anees.toFixed(3)} (expected 2 for a consistent filter)`);
console.log(`steady-state gain: iterated ${gain.toFixed(6)}, closed form ${gainExact.toFixed(6)}`);
const ok = rmseFilter < 0.6 * rmseRaw && Math.abs(anees - 2) < 0.15 && Math.abs(gain - gainExact) < 1e-9;
console.log(ok ? "PASS" : "FAIL");
if (!ok) throw new Error("kalman checks failed");
```

---

## Measured result

```text
position RMSE: raw measurement 2.009 m, Kalman 0.529 m
mean NEES over 45000 samples: 2.044 (expected 2 for a consistent filter)
steady-state gain: iterated 0.095125, closed form 0.095125
PASS
```

## Reading the numbers

- The filter must beat the raw sensor on the same truth: if not, `Q` or `R` is wrong or the model is wrong.
- Mean NEES near 2 (the state dimension) shows the covariance the filter reports is the covariance it really has. Far above 2 means over-confident (`Q` or `R` too small); far below means pessimistic. Use NIS (innovation squared over `S`, expected value 1 for a scalar measurement) when no ground truth exists.
- The Joseph form costs a few multiplications and keeps `P` symmetric and positive under rounding; the short form `(I - KH) P` does not.
- Tune `Q` and `R` on simulated data from known values first, then on recorded data, never the reverse.
- Nonlinear models (EKF, UKF) need a Jacobian or sigma points: validate them against this linear case first, where the answer is exact.
