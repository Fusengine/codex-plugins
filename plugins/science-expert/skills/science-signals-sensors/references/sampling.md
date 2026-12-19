---
name: sampling
description: Sample rate, Nyquist limit, aliasing, anti-alias filtering and resampling, with a measured aliasing case
when-to-use: Choosing a sample rate, downsampling, or finding a frequency that should not be there
---

# Sampling, Aliasing and Resampling

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Nyquist%E2%80%93Shannon_sampling_theorem. Numbers from [templates/fft-spectrum.md](templates/fft-spectrum.md), executed 2026-12-17.

## Rules

- Sampling at `fs` represents frequencies below `fs / 2` (the Nyquist frequency). Energy above it folds back: a frequency `f` appears at `|f - k * fs|` for the integer `k` that lands it in `[0, fs / 2]`.
- Measured: a 700 Hz tone sampled at 1000 Hz appears at 299.8 Hz (bin width 0.977 Hz), indistinguishable from a real 300 Hz tone.
- Aliasing cannot be removed after sampling. Remove content above `fs / 2` **before** sampling (analog filter) or **before** downsampling (digital low-pass).
- Always record the sample rate and the units with the data; a signal without `fs` has no frequency axis.
- Real sample clocks jitter and drift: timestamps, not an assumed constant `fs`, are the truth (see [sensor-fusion.md](sensor-fusion.md)).

## Downsampling by an integer factor M

1. Low-pass at about `0.8 * (fs / M) / 2` with a FIR (design and measure it: [templates/filter-validation.md](templates/filter-validation.md)).
2. Keep every M-th sample.
3. Check: a tone above the new Nyquist frequency must be attenuated, not folded. Test with a synthetic tone, expected level below your tolerance.

## Upsampling and non-integer ratios

Insert zeros, low-pass (interpolation), or use polyphase resampling; linear interpolation is acceptable for display, not for spectra. For irregular timestamps, interpolate onto a regular grid after deciding the rule (linear, hold) and record it. A maintained library routine (scipy `resample_poly`) is optional (requires uv); without it write the FIR interpolator and prove it on a band-limited tone.

## Choosing fs

`fs >= 2.5 * f_max` as a practical minimum with a real anti-alias filter (the theoretical 2x needs an ideal filter). Oversample when the filter must be cheap.
