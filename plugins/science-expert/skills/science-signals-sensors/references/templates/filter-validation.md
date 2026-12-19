---
name: filter-validation
description: Design a windowed-sinc FIR low-pass and a Butterworth biquad in TypeScript, measure their frequency response and prove them on a synthetic signal with a known answer
keywords: FIR, windowed sinc, Hamming, biquad, Butterworth, frequency response, group delay, stability, synthetic signal
---

# Template: Filter Design and Validation (Bun, no dependencies)

## Usage

Copy the block into `filters.ts` and run `bun filters.ts`. A filter is accepted on its measured behaviour, not on the formula that designed it: the script evaluates the frequency response directly from the coefficients (`H(w) = sum h[n] e^{-jwn}`), checks passband, cutoff and stopband gains, linear phase and pole stability, then runs both filters on a synthetic mix of a 5 Hz signal and a 200 Hz interferer whose clean answer is known.

Biquad coefficients follow the widely used RBJ audio-EQ cookbook low-pass (bilinear transform with `Q = 1/sqrt(2)` for Butterworth). Executed 2026-12-17 on Bun 1.4.5, output under "Measured result". The scipy.signal route (`butter`, `firwin`, `sosfiltfilt`) is in [scipy-signal-uv.md](scipy-signal-uv.md) and needs uv.

---

## `filters.ts`

```ts
const fs = 1000; // Hz sample rate
const fc = 40; // Hz cutoff

/** Windowed-sinc low-pass FIR (Hamming), odd length -> exactly linear phase, unit DC gain. */
function firLowpass(taps: number, cutoffHz: number): number[] {
	const m = (taps - 1) / 2;
	const wc = (2 * Math.PI * cutoffHz) / fs;
	const h = Array.from({ length: taps }, (_, n) => {
		const k = n - m;
		const sinc = k === 0 ? wc / Math.PI : Math.sin(wc * k) / (Math.PI * k);
		return sinc * (0.54 - 0.46 * Math.cos((2 * Math.PI * n) / (taps - 1)));
	});
	const sum = h.reduce((a, b) => a + b, 0);
	return h.map((v) => v / sum);
}

/** RBJ low-pass biquad; q = 1/sqrt(2) is Butterworth. Returns normalized [b0, b1, b2, a1, a2]. */
function biquadLowpass(cutoffHz: number, q = Math.SQRT1_2): number[] {
	const w0 = (2 * Math.PI * cutoffHz) / fs;
	const alpha = Math.sin(w0) / (2 * q);
	const c = Math.cos(w0);
	const a0 = 1 + alpha;
	return [(1 - c) / 2 / a0, (1 - c) / a0, (1 - c) / 2 / a0, (-2 * c) / a0, (1 - alpha) / a0];
}

/** |H| and phase at frequency f from numerator b and denominator a (a[0] = 1), evaluated at z = e^{jw}. */
function response(b: number[], a: number[], f: number): { gain: number; phase: number } {
	const w = (2 * Math.PI * f) / fs;
	const ev = (c: number[]): [number, number] =>
		c.reduce<[number, number]>(([re, im], v, n) => [re + v * Math.cos(w * n), im - v * Math.sin(w * n)], [0, 0]);
	const [nr, ni] = ev(b);
	const [dr, di] = ev(a);
	const den = dr * dr + di * di;
	const re = (nr * dr + ni * di) / den;
	const im = (ni * dr - nr * di) / den;
	return { gain: Math.hypot(re, im), phase: Math.atan2(im, re) };
}
const db = (g: number): number => 20 * Math.log10(g);

function applyFir(h: number[], x: number[]): number[] {
	return x.map((_, i) => h.reduce((s, c, k) => (i - k >= 0 ? s + c * x[i - k] : s), 0));
}
function applyBiquad([b0, b1, b2, a1, a2]: number[], x: number[]): number[] {
	let [x1, x2, y1, y2] = [0, 0, 0, 0];
	return x.map((v) => {
		const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
		[x2, x1, y2, y1] = [x1, v, y1, y];
		return y;
	});
}

const taps = 101;
const h = firLowpass(taps, fc);
const bq = biquadLowpass(fc);
const fir = (f: number) => db(response(h, [1], f).gain);
const iir = (f: number) => db(response(bq.slice(0, 3), [1, bq[3], bq[4]], f).gain);

// Stability: both poles of z^2 + a1 z + a2 inside the unit circle <=> |a2| < 1 and |a1| < 1 + a2.
const stable = Math.abs(bq[4]) < 1 && Math.abs(bq[3]) < 1 + bq[4];
// Linear phase: symmetric taps.
const symmetric = h.every((v, i) => Math.abs(v - h[taps - 1 - i]) < 1e-15);

// Synthetic signal: 5 Hz wanted (amplitude 1) + 200 Hz interferer (amplitude 1).
const N = 2000;
const clean = Array.from({ length: N }, (_, i) => Math.sin((2 * Math.PI * 5 * i) / fs));
const noisy = clean.map((v, i) => v + Math.sin((2 * Math.PI * 200 * i) / fs));
const delay = (taps - 1) / 2; // FIR group delay in samples
const outFir = applyFir(h, noisy);
const outIir = applyBiquad(bq, noisy);
const settle = 400; // skip the start-up transient
const rmsFir = Math.sqrt(
	Array.from({ length: N - settle }, (_, k) => (outFir[settle + k] - clean[settle + k - delay]) ** 2).reduce((a, b) => a + b, 0) / (N - settle),
);
// The biquad has a frequency-dependent delay: compare amplitude only (RMS of output vs RMS of clean).
const rms = (x: number[]) => Math.sqrt(x.slice(settle).reduce((s, v) => s + v * v, 0) / (x.length - settle));

console.log(`FIR ${taps} taps: DC ${fir(0).toFixed(2)} dB, ${fc} Hz ${fir(fc).toFixed(2)} dB, 200 Hz ${fir(200).toFixed(1)} dB, symmetric ${symmetric}`);
console.log(`Butterworth biquad: DC ${iir(0).toFixed(2)} dB, ${fc} Hz ${iir(fc).toFixed(2)} dB, 200 Hz ${iir(200).toFixed(1)} dB, stable ${stable}`);
console.log(`FIR delay ${delay} samples; RMS error vs delayed clean 5 Hz sine: ${rmsFir.toExponential(2)}`);
console.log(`biquad output RMS ${rms(outIir).toFixed(4)} vs clean RMS ${rms(clean).toFixed(4)}`);
const ok =
	Math.abs(fir(0)) < 1e-9 && fir(200) < -50 && symmetric && Math.abs(iir(fc) + 3.01) < 0.05 && iir(200) < -25 && stable &&
	rmsFir < 0.01 && Math.abs(rms(outIir) - rms(clean)) < 0.02;
console.log(ok ? "PASS" : "FAIL");
if (!ok) throw new Error("filter validation failed");
```

---

## Measured result

```text
FIR 101 taps: DC -0.00 dB, 40 Hz -6.01 dB, 200 Hz -74.7 dB, symmetric true
Butterworth biquad: DC 0.00 dB, 40 Hz -3.01 dB, 200 Hz -30.4 dB, stable true
FIR delay 50 samples; RMS error vs delayed clean 5 Hz sine: 1.73e-3
biquad output RMS 0.7073 vs clean RMS 0.7071
PASS
```

## Reading the numbers

- The Butterworth biquad is -3.01 dB at the cutoff by construction; the FIR is about -6 dB there (windowed-sinc puts the -6 dB point at the cutoff). State which convention your spec uses.
- The FIR delays everything by `(taps - 1) / 2` samples, the same for all frequencies (linear phase): subtract it before comparing with the reference. The biquad has a frequency-dependent delay; for offline data use forward-backward filtering (zero phase), which squares the magnitude response.
- A filter that is stable on paper can be unstable in fixed-point or at high order: cascade second-order sections, never one high-order polynomial.
- Never trust a design without a response plot or table at the frequencies that matter; this script prints them.
