---
name: scipy-signal-uv
description: scipy.signal reference script (Butterworth SOS, zero-phase filtering, FIR, Welch PSD) run with uv and PEP 723 - optional tier, requires uv
keywords: scipy.signal, butter, sosfiltfilt, freqz_sos, firwin, welch, uv, PEP 723, oracle
---

# Template: scipy.signal Oracle Script (requires uv)

## Usage

Optional tier. Executed: not executed: requires uv (this machine has Python 3.9.6 and no uv, and the plugin's runtime rule ([runtime-detection.md](../../../science-compute-verify/references/runtime-detection.md)) forbids making uv a prerequisite). Use it only when uv is already on the host, to cross-check the Bun templates ([filter-validation.md](filter-validation.md), [fft-spectrum.md](fft-spectrum.md)) against scipy, or for work the TypeScript tier does not cover (higher-order IIR design, Welch PSD of long records). Without uv, say "not verified against scipy" and rely on the Bun proofs.

Facts checked against the SciPy 1.18.0 manual on 2026-12-17, Verified: 2026-12-17:
- `scipy.signal.butter(N, Wn, btype='low', analog=False, output='ba', fs=None)`: with `fs`, `Wn` is in the same unit as `fs`; `output='sos'` is recommended for general filtering. https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.butter.html
- `scipy.signal.freqz_sos(sos, worN=512, whole=False, fs=2*pi)` computes the response of SOS filters; `sosfreqz` is a legacy alias (obsolete since 1.15.0). https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.freqz_sos.html
- `scipy.signal.sosfiltfilt(sos, x, axis=-1, padtype='odd', padlen=None)` filters forward and backward (zero phase). https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.sosfiltfilt.html
- `scipy.signal.firwin(numtaps, cutoff, *, width=None, window='hamming', pass_zero=True, scale=True, fs=None)`: a scalar `cutoff` is the half-amplitude (-6 dB) point. https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.firwin.html
- `scipy.signal.welch(x, fs=1.0, window='hann_periodic', nperseg=None, ..., scaling='density')`. https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.welch.html

Versions (PyPI, read 2026-12-17): scipy 1.18.1 and numpy 2.5.5, both need Python >= 3.12, so the script pins `requires-python`. Pin `exclude-newer` to freeze results.

---

## `signal_oracle.py`

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy"]
# ///
"""Run: uv run signal_oracle.py   (prints gains in dB that the Bun templates must match)."""
import numpy as np
from scipy import signal

fs = 1000.0  # Hz
fc = 40.0  # Hz

# Butterworth order 2 low-pass as second-order sections, response at fc and 200 Hz
sos = signal.butter(2, fc, btype="low", fs=fs, output="sos")
freqs, resp = signal.freqz_sos(sos, worN=[0.0, fc, 200.0], fs=fs)
print("butter(2) gain dB at 0, 40, 200 Hz:", np.round(20 * np.log10(np.abs(resp)), 2))

# FIR windowed sinc, 101 taps, same cutoff
h = signal.firwin(101, fc, fs=fs)
_, hresp = signal.freqz(h, worN=[0.0, fc, 200.0], fs=fs)
print("firwin(101) gain dB at 0, 40, 200 Hz:", np.round(20 * np.log10(np.abs(hresp) + 1e-300), 2))

# Zero-phase filtering of 5 Hz + 200 Hz: no delay, so the error against the clean sine is small
t = np.arange(2000) / fs
clean = np.sin(2 * np.pi * 5 * t)
noisy = clean + np.sin(2 * np.pi * 200 * t)
out = signal.sosfiltfilt(sos, noisy)
print("zero-phase RMS error after edges:", float(np.sqrt(np.mean((out[200:-200] - clean[200:-200]) ** 2))))

# Welch PSD peak of a 50 Hz tone
f, pxx = signal.welch(np.sin(2 * np.pi * 50 * t), fs=fs, nperseg=512)
print("Welch peak at Hz:", float(f[np.argmax(pxx)]))
```

## Expected result (to compare, not yet executed)

The Bun template [filter-validation.md](filter-validation.md) prints -3.01 dB at 40 Hz for the Butterworth biquad and -6.01 dB for the 101-tap FIR; scipy should agree at those frequencies (the Bun biquad reads -30.4 dB at 200 Hz, the FIR -74.7 dB; both bilinear-transform effects, so the analog formula `-10 log10(1 + (f / fc)^(2N))` is only a sanity bound there, exact only at fc). A mismatch means one of the two implementations is wrong: find which with a third source before changing anything, and record the outcome only after the script has really run.
