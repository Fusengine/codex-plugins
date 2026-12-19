---
name: spectral
description: FFT, bin resolution, windows, leakage, zero-padding and Welch power spectral density, with measured leakage
when-to-use: Finding frequencies in data, estimating noise spectra, or checking an FFT implementation
---

# Spectral Analysis

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Welch%27s_method, https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.welch.html (SciPy 1.18.0). Numbers from [templates/fft-spectrum.md](templates/fft-spectrum.md), executed 2026-12-17.

## Facts

- FFT of `n` samples at `fs` gives bins spaced `fs / n` apart. Two tones closer than that cannot be separated; record longer to improve resolution.
- Zero-padding interpolates the display between bins; it adds no resolution.
- A tone that does not fit an integer number of periods leaks. Measured (100.5 Hz tone, level 300 Hz away relative to the peak): rectangular window 6.25e-4, Hann window 1.09e-8.
- Windows trade main-lobe width for side-lobe level: rectangular narrowest and leakiest, Hann a good default, flat-top for amplitude accuracy.
- Amplitude: normalize by `n` (and by the window sum for windowed data); a peak value without the normalization stated is meaningless.
- Parseval: `sum |x|^2 = (1/n) * sum |X|^2` is a free test of a transform (measured relative error 1.4e-15).
- Real input gives a symmetric spectrum: read only bins `0 .. n/2`.

## Noise: Welch PSD

One periodogram is noisy (its variance does not shrink with more data). Welch's method splits the record into overlapping windowed segments and averages their periodograms: lower variance, coarser resolution. Units of a power spectral density are signal units squared per Hz; the scipy default `scaling='density'` follows that. Pick `nperseg` from the resolution you need (`fs / nperseg`).

## Implementation and proof

Write the transform (radix-2 here, power-of-two length) and keep a naive DFT as the test oracle: measured max difference 1.07e-13 for n = 1024. Reduce the angle index (`k * t mod n`) in the oracle, otherwise the oracle itself loses accuracy. Non power-of-two lengths: pad, or use Bluestein/mixed radix from a maintained library (optional uv tier) and test it against the same oracle.
