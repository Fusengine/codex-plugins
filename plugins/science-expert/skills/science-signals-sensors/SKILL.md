---
name: science-signals-sensors
description: Use when processing signals or sensor data - sampling and aliasing, FFT and spectra, filter design (FIR/IIR), resampling, noise and calibration, Kalman and complementary filters, IMU/GPS fusion, timestamp alignment - with the FFT, filters and Kalman filter written in TypeScript and proven against a naive DFT, measured frequency responses and simulated ground truth (Bun, no stale npm dependency), scipy.signal and filterpy only as an optional uv tier. Do not use for audio/camera APIs on Apple platforms (media-vision), metrics and alerting pipelines (devops-observability), or coordinate systems alone (science-units-geodesy).
---

<objective>
Covers turning raw sampled data into trustworthy numbers: sample rate and aliasing,
spectra with their resolution and leakage, filters accepted on measured response, noise
and calibration, Kalman and complementary filters validated on simulated ground truth,
and sensor fusion with timestamp alignment. The npm FFT and Kalman packages are stale, so
the code is written and proven here. Not covered: Apple audio and camera APIs
(media-vision), metrics pipelines and alerting (devops-observability), coordinate systems
and datums (science-units-geodesy).
</objective>

# Signals and Sensors

## Agent Workflow (mandatory)

Before any processing, run in parallel (one `spawn_agent` call each when the agent has the tool, otherwise do them yourself):

1. **explore-codebase** - find sample rates, units, existing filters, recorded data and tests
2. **research-expert** - re-check library versions and the reference values you will compare against
3. **mcp__context7__query-docs** (`/scipy/scipy`) - confirm every scipy.signal call before writing it

Then run `command -v bun python3 uv` (skill `science-compute-verify`) and use the first route that covers the task. After writing code, run **sniper**.

---

## Overview

| Task | Route A: Bun + TypeScript | Route B: Python stdlib | Route C: uv (optional) |
|------|---------------------------|------------------------|------------------------|
| Spectrum, peak frequency | radix-2 FFT ([fft-spectrum.md](references/templates/fft-spectrum.md)) | own DFT with `cmath` | numpy/scipy FFT, Welch PSD |
| FIR / biquad design | windowed sinc, RBJ biquad ([filter-validation.md](references/templates/filter-validation.md)) | same formulas | `butter`, `firwin`, `sosfiltfilt` ([scipy-signal-uv.md](references/templates/scipy-signal-uv.md)) |
| State estimation | linear Kalman ([kalman-filter.md](references/templates/kalman-filter.md)) | same | filterpy, pykalman (cross-check) |
| Tilt from gyro + accelerometer | complementary filter ([complementary-filter.md](references/templates/complementary-filter.md)) | same | same |
| Heavy resampling, long PSDs | not verified here | not verified here | scipy.signal |

---

## Critical Rules

1. **State the sample rate and units** - a signal without `fs` has no frequency axis; record both with the data.
2. **Anti-alias before sampling or downsampling** - aliasing cannot be undone (700 Hz at 1000 Hz appears at 299.8 Hz, measured) ([sampling.md](references/sampling.md)).
3. **Accept a filter on its measured response** - gain at DC, cutoff, interferer and stopband edge, plus a synthetic signal with a known answer ([filter-design.md](references/filter-design.md)).
4. **Prove the transform against the definition** - a naive DFT is the permanent test oracle; Parseval is a free second check ([spectral.md](references/spectral.md)).
5. **Validate a Kalman filter on simulated ground truth** - error beats the raw sensor, NEES averages the state dimension, closed form where one exists ([kalman.md](references/kalman.md)).
6. **Never invent noise numbers** - measure them or cite the datasheet; otherwise write "assumed" and run a sensitivity case ([noise-calibration.md](references/noise-calibration.md)).
7. **Align timestamps before fusing** - a constant clock offset looks like a bias ([sensor-fusion.md](references/sensor-fusion.md)).
8. **A missing tier is "not verified"** - never install uv or scipy yourself; never quote a scipy figure from memory.

---

## Architecture

```
dsp/fft.ts          # transform + naive DFT oracle
dsp/filters.ts      # FIR/biquad design + response measurement
dsp/kalman.ts       # filter step (Joseph form), model matrices
dsp/simulate.ts     # seeded truth + sensor noise generator
dsp/validate.ts     # RMSE, NEES, response checks, exit code on failure
```

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (route A, templates executed here 2026-12-17)"
python: "3.9.6 stdlib: math, cmath (route B, own DFT and filters)"
scipy: "1.18.1 (2026-08-21; optional uv tier, needs Python >=3.12, docs read at 1.18.0, not executed here)"
numpy: "2.5.5 (2026-11-15; optional uv tier, needs Python >=3.12, not executed here)"
filterpy: "2.0.0 (2026-10-26; optional uv tier, thin: cross-check against the Bun proof, not executed here)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Sampling** | [sampling.md](references/sampling.md) | Nyquist, aliasing, downsampling, timestamps |
| **Spectral** | [spectral.md](references/spectral.md) | FFT resolution, windows, leakage, Welch PSD |
| **Filter design** | [filter-design.md](references/filter-design.md) | FIR vs IIR, cutoff conventions, stability, zero phase |
| **Noise and calibration** | [noise-calibration.md](references/noise-calibration.md) | bias, scale, Allan variance, noise parameters |
| **Kalman** | [kalman.md](references/kalman.md) | model, Q and R tuning, NEES/NIS, EKF/UKF |
| **Sensor fusion** | [sensor-fusion.md](references/sensor-fusion.md) | gyro + accelerometer, IMU + GPS, time alignment |

### Templates

| Template | When to Use |
|----------|-------------|
| [fft-spectrum.md](references/templates/fft-spectrum.md) | FFT proven vs naive DFT, tone detection, leakage, aliasing (Bun) |
| [filter-validation.md](references/templates/filter-validation.md) | FIR + Butterworth biquad, measured response, synthetic test (Bun) |
| [kalman-filter.md](references/templates/kalman-filter.md) | constant-velocity Kalman vs ground truth, closed form, NEES (Bun) |
| [complementary-filter.md](references/templates/complementary-filter.md) | gyro + accelerometer fusion vs truth (Bun) |
| [scipy-signal-uv.md](references/templates/scipy-signal-uv.md) | scipy.signal oracle, requires uv, not executed here |

---

## Quick Reference

```bash
command -v bun python3 uv                                   # which routes exist
bun fft.ts && bun filters.ts && bun kalman.ts && bun complementary.ts   # all four proofs, exit 1 on failure
```

---

## Best Practices

### DO
- Seed every random generator and print the seed with the result
- Report RMSE, NEES and tolerances, not "looks smooth"
- Keep the naive DFT and the closed-form cases as permanent tests

### DON'T
- Trust a library FFT or Kalman filter without a reference case
- Tune `Q` and `R` on recorded data before simulated data
- Compare a delayed filter output with an undelayed reference

---

## Related skills

- science-compute-verify
- science-numerics
- science-physics-simulation
- science-statistics-forecasting
- science-units-geodesy
- science-differential-testing
- media-vision
- devops-observability
- $typescript-expert:ts-runtime-bun
