---
name: filter-design
description: FIR versus IIR, windowed-sinc and Butterworth design, stability, zero-phase filtering and acceptance by measured response
when-to-use: Designing, choosing or checking a low-pass, high-pass or band filter
---

# Filter Design

Verified: 2026-12-17 | Sources: https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.butter.html, https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.firwin.html (SciPy 1.18.0). Numbers from [templates/filter-validation.md](templates/filter-validation.md), executed 2026-12-17.

## FIR or IIR

| | FIR | IIR (Butterworth biquad) |
|---|-----|--------------------------|
| Phase | Exactly linear with symmetric taps: constant delay `(taps - 1) / 2` | Frequency-dependent delay |
| Stability | Always stable | Check poles |
| Cost for a sharp cutoff | Many taps (101 here) | Few sections |
| Measured at 200 Hz (cutoff 40 Hz, fs 1000 Hz) | -74.7 dB | -30.4 dB (order 2) |

## Cutoff conventions differ

A Butterworth cutoff is the -3 dB point (measured -3.01 dB). A windowed-sinc FIR cutoff is the half-amplitude point, -6 dB (measured -6.01 dB; scipy documents the same for `firwin`). State which one your specification means before comparing designs.

## Stability

A second-order section `z^2 + a1 z + a2` has both poles inside the unit circle iff `|a2| < 1` and `|a1| < 1 + a2`. Build higher orders by cascading second-order sections; one high-order polynomial loses accuracy and can turn unstable. In fixed-point or float32, test the response again at the real precision.

## Zero-phase (offline) filtering

Filtering forward then backward cancels the phase delay and squares the magnitude response; the scipy routine for second-order sections is `sosfiltfilt` (optional uv tier). Not available in real time (needs the future samples). Handle the edges: the start-up transient needs padding or must be discarded (`settle` samples in the template).

## Acceptance rule

A design is accepted on measured behaviour: print gain at DC, at the cutoff, at the interferer, and at the stopband edge; check symmetry or pole positions; run a synthetic signal whose clean answer is known and report the RMS error after the transient. The template does all of this; the specification (passband ripple, stopband attenuation) is written before the design, not fitted afterwards.
