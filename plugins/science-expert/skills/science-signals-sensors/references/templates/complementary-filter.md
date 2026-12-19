---
name: complementary-filter
description: Gyro plus accelerometer tilt fusion with a complementary filter, checked against simulated ground truth and a predicted bias error
keywords: complementary filter, gyroscope bias, accelerometer tilt, sensor fusion, IMU, time constant
---

# Template: Complementary Filter, Gyro + Accelerometer (Bun, no dependencies)

## Usage

Copy the block into `complementary.ts` and run `bun complementary.ts`. The cheap alternative to a Kalman filter for one tilt angle: trust the integrated gyro at high frequency (smooth, but its bias makes it drift) and the accelerometer angle at low frequency (noisy, but unbiased). The filter is `angle = alpha * (angle + gyro * dt) + (1 - alpha) * accelAngle`, with time constant `tau = alpha * dt / (1 - alpha)`.

The script simulates a swaying angle with a known truth, a gyro with a constant bias and noise, and a noisy accelerometer angle, then compares three estimates against the truth and checks that the steady error of the fused estimate matches the prediction `bias * tau`. Executed 2026-12-17 on Bun 1.4.5, output under "Measured result". Units: angle in rad, rate in rad/s, time in s.

---

## `complementary.ts`

```ts
let seed = 99; // seeded PRNG (mulberry32) + Box-Muller: failures are reproducible
const uni = (): number => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296;
};
const gauss = (): number => Math.sqrt(-2 * Math.log(uni())) * Math.cos(2 * Math.PI * uni());

const dt = 0.01; // s
const T = 60; // s
const gyroBias = 0.02; // rad/s
const gyroNoise = 0.01; // rad/s, 1 sigma
const accelNoise = 0.1; // rad, 1 sigma
const alpha = 0.98;
const tau = (alpha * dt) / (1 - alpha); // s, the crossover time constant

const truth = (t: number): number => 0.5 * Math.sin(0.5 * t);
const rate = (t: number): number => 0.25 * Math.cos(0.5 * t);

let gyroOnly = 0;
let fused = 0;
let seGyro = 0;
let seAccel = 0;
let seFused = 0;
let n = 0;
for (let i = 1; i <= T / dt; i++) {
	const t = i * dt;
	const gyro = rate(t) + gyroBias + gyroNoise * gauss();
	const accel = truth(t) + accelNoise * gauss();
	gyroOnly += gyro * dt;
	fused = alpha * (fused + gyro * dt) + (1 - alpha) * accel;
	if (t > 10) {
		seGyro += (gyroOnly - truth(t)) ** 2;
		seAccel += (accel - truth(t)) ** 2;
		seFused += (fused - truth(t)) ** 2;
		n++;
	}
}
const rms = (se: number): number => Math.sqrt(se / n);
console.log(`RMS angle error after 10 s: gyro only ${rms(seGyro).toFixed(3)} rad, accelerometer only ${rms(seAccel).toFixed(3)} rad, complementary ${rms(seFused).toFixed(3)} rad`);
console.log(`predicted bias-induced error bias * tau = ${(gyroBias * tau).toFixed(3)} rad (tau = ${tau.toFixed(2)} s)`);
const ok = rms(seFused) < 0.5 * rms(seAccel) && rms(seFused) < 0.2 * rms(seGyro) && rms(seFused) < 3 * gyroBias * tau;
console.log(ok ? "PASS" : "FAIL");
if (!ok) throw new Error("complementary filter checks failed");
```

---

## Measured result

```text
RMS angle error after 10 s: gyro only 0.761 rad, accelerometer only 0.100 rad, complementary 0.015 rad
predicted bias-induced error bias * tau = 0.010 rad (tau = 0.49 s)
PASS
```

## Reading the numbers

- Gyro-only error grows with time (bias integrates); accelerometer-only error is white noise of the accelerometer; the fused estimate beats both because each sensor covers the other's weakness.
- `tau` is the design knob: a larger `alpha` trusts the gyro longer (smoother, slower to cancel drift); the residual from a constant gyro bias is about `bias * tau`.
- This one-axis form holds for small tilt angles. Full 3D attitude needs quaternions (`science-physics-simulation`, `references/templates/quaternion-rotation.md`) and, when accelerations are not just gravity, a Kalman-type filter ([kalman-filter.md](kalman-filter.md)).
- Align sensor timestamps first: a fixed delay between gyro and accelerometer looks like a bias. See `references/sensor-fusion.md`.
