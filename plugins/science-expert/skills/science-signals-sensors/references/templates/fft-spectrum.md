---
name: fft-spectrum
description: Radix-2 FFT in TypeScript proven against a naive DFT, with Parseval, tone detection, window leakage and an aliasing demonstration
keywords: FFT, DFT, Parseval, Hann window, spectral leakage, aliasing, Nyquist, bin resolution
---

# Template: FFT and Spectrum Checks (Bun, no dependencies)

## Usage

Copy the block into `fft.ts` and run `bun fft.ts`. The npm FFT packages found by the research are stale (`fft.js` last release 2021, `ml-fft` 2016), so this template writes the transform and proves it: against a naive O(n^2) DFT, by an inverse round trip, and by Parseval's theorem. Then it measures the three things that bite in practice: bin resolution, window leakage, and aliasing above the Nyquist frequency.

Executed 2026-12-17 on Bun 1.4.5, output under "Measured result".

---

## `fft.ts`

```ts
type C = { re: Float64Array; im: Float64Array };

/** In-place iterative radix-2 FFT; n must be a power of two. inverse = true includes the 1/n. */
function fft(x: C, inverse = false): void {
	const n = x.re.length;
	if (n & (n - 1)) throw new Error("length must be a power of two");
	for (let i = 1, j = 0; i < n; i++) {
		let bit = n >> 1;
		for (; j & bit; bit >>= 1) j ^= bit;
		j ^= bit;
		if (i < j) {
			[x.re[i], x.re[j]] = [x.re[j], x.re[i]];
			[x.im[i], x.im[j]] = [x.im[j], x.im[i]];
		}
	}
	for (let len = 2; len <= n; len <<= 1) {
		const ang = ((inverse ? 2 : -2) * Math.PI) / len;
		for (let i = 0; i < n; i += len) {
			for (let k = 0; k < len / 2; k++) {
				const wr = Math.cos(ang * k);
				const wi = Math.sin(ang * k);
				const a = i + k;
				const b = a + len / 2;
				const tr = x.re[b] * wr - x.im[b] * wi;
				const ti = x.re[b] * wi + x.im[b] * wr;
				x.re[b] = x.re[a] - tr;
				x.im[b] = x.im[a] - ti;
				x.re[a] += tr;
				x.im[a] += ti;
			}
		}
	}
	if (inverse) for (let i = 0; i < n; i++) { x.re[i] /= n; x.im[i] /= n; }
}

/** Reference: the definition of the DFT, O(n^2). */
function naiveDft(re: Float64Array): C {
	const n = re.length;
	const out: C = { re: new Float64Array(n), im: new Float64Array(n) };
	for (let k = 0; k < n; k++) {
		for (let t = 0; t < n; t++) {
			const ang = (2 * Math.PI * ((k * t) % n)) / n; // reduce k*t first: huge angles lose accuracy
			out.re[k] += re[t] * Math.cos(ang);
			out.im[k] -= re[t] * Math.sin(ang);
		}
	}
	return out;
}

const magnitude = (x: C): number[] => Array.from(x.re, (r, i) => Math.hypot(r, x.im[i]));
const peakBin = (m: number[]): number => m.indexOf(Math.max(...m.slice(0, m.length / 2)));
const hann = (n: number): number[] => Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));

let seed = 7; // seeded PRNG (mulberry32): failures are reproducible
const rnd = (): number => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// 1. FFT vs naive DFT, round trip, Parseval (n = 1024 random samples).
const n = 1024;
const sig = Float64Array.from({ length: n }, () => rnd() * 2 - 1);
const ref = naiveDft(sig);
const spec: C = { re: sig.slice(), im: new Float64Array(n) };
fft(spec);
const dftErr = Math.max(...Array.from(spec.re, (r, i) => Math.max(Math.abs(r - ref.re[i]), Math.abs(spec.im[i] - ref.im[i]))));
const back: C = { re: spec.re.slice(), im: spec.im.slice() };
fft(back, true);
const trip = Math.max(...Array.from(back.re, (r, i) => Math.abs(r - sig[i])));
const eTime = sig.reduce((s, v) => s + v * v, 0);
const eFreq = magnitude(spec).reduce((s, v) => s + v * v, 0) / n;
const parseval = Math.abs(eTime - eFreq) / eTime;

// 2. Tone detection: 50 Hz and 120 Hz at fs = 1000 Hz, n = 1024 -> bin width fs / n = 0.977 Hz.
const fs = 1000;
const tone = (hz: number, amp: number) => (t: number) => amp * Math.sin((2 * Math.PI * hz * t) / fs);
const two = Float64Array.from({ length: n }, (_, t) => tone(50, 1)(t) + tone(120, 0.5)(t));
const s2: C = { re: two.slice(), im: new Float64Array(n) };
fft(s2);
const m2 = magnitude(s2);
const found = peakBin(m2) * (fs / n);

// 3. Leakage: a tone between bins (100.5 Hz) spreads; a Hann window cuts the far-away leakage.
const off = Float64Array.from({ length: n }, (_, t) => tone(100.5, 1)(t)); // bin 102.9: not an integer
const w = hann(n);
const farBin = Math.round(300 / (fs / n));
const raw: C = { re: off.slice(), im: new Float64Array(n) };
const win: C = { re: off.map((v, i) => v * w[i]), im: new Float64Array(n) };
fft(raw);
fft(win);
const leakRaw = magnitude(raw)[farBin] / Math.max(...magnitude(raw));
const leakWin = magnitude(win)[farBin] / Math.max(...magnitude(win));

// 4. Aliasing: 700 Hz sampled at 1000 Hz (Nyquist 500 Hz) shows up at 300 Hz.
const alias: C = { re: Float64Array.from({ length: n }, (_, t) => tone(700, 1)(t)), im: new Float64Array(n) };
fft(alias);
const aliasAt = peakBin(magnitude(alias)) * (fs / n);

console.log(`FFT vs naive DFT max error ${dftErr.toExponential(2)}, round trip ${trip.toExponential(2)}, Parseval rel. error ${parseval.toExponential(2)}`);
console.log(`two tones 50 + 120 Hz: strongest peak at ${found.toFixed(2)} Hz (bin width ${(fs / n).toFixed(3)} Hz)`);
console.log(`leakage of a 100.5 Hz tone, level at 300 Hz relative to peak: rectangular ${leakRaw.toExponential(2)}, Hann ${leakWin.toExponential(2)}`);
console.log(`700 Hz tone sampled at 1000 Hz appears at ${aliasAt.toFixed(2)} Hz`);
const ok = dftErr < 1e-10 && trip < 1e-12 && parseval < 1e-12 && Math.abs(found - 50) < fs / n && leakWin < leakRaw / 10 && Math.abs(aliasAt - 300) < fs / n;
console.log(ok ? "PASS" : "FAIL");
if (!ok) throw new Error("fft checks failed");
```

---

## Measured result

```text
FFT vs naive DFT max error 1.07e-13, round trip 5.55e-16, Parseval rel. error 1.36e-15
two tones 50 + 120 Hz: strongest peak at 49.80 Hz (bin width 0.977 Hz)
leakage of a 100.5 Hz tone, level at 300 Hz relative to peak: rectangular 6.25e-4, Hann 1.09e-8
700 Hz tone sampled at 1000 Hz appears at 299.80 Hz
PASS
```

## Reading the numbers

- Agreement with the definition (about 1e-13 for n = 1024) is the proof that the butterflies and the bit reversal are right; keep the naive DFT as the permanent test oracle, it is six lines.
- Frequency resolution is `fs / n`, not better: two tones closer than that merge. Zero-padding interpolates the display, it adds no resolution.
- A tone that does not fit an integer number of periods leaks into every bin; a Hann window trades a wider main lobe for far lower side lobes.
- Aliasing cannot be undone after sampling: filter below `fs / 2` before sampling or before downsampling (see `references/sampling.md`).
- For heavy production spectra use a maintained library with its own tests; the scipy/numpy route needs uv (`references/templates/scipy-signal-uv.md`).
