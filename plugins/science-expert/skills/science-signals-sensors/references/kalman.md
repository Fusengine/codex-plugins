---
name: kalman
description: Linear, extended and unscented Kalman filters, process and measurement noise tuning, and NEES/NIS consistency tests
when-to-use: Estimating a state from noisy measurements with a model; tuning or debugging a Kalman filter
---

# Kalman Filtering

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Kalman_filter. Numbers from [templates/kalman-filter.md](templates/kalman-filter.md), executed 2026-12-17. The npm `kalman-filter` package (2.3.0, 2023) and the Rust/Go/Swift Kalman repos found by the research are stale or tiny: write the filter and prove it.

## Model

State `x`, transition `F`, process noise covariance `Q`, measurement `z = H x + v` with covariance `R`.
Predict: `x- = F x`, `P- = F P F' + Q`. Update: `S = H P- H' + R`, `K = P- H' S^-1`, `x = x- + K (z - H x-)`, `P = (I - KH) P- (I - KH)' + K R K'` (Joseph form: stays symmetric and positive).

## Variants

| Filter | Use when | Cost |
|--------|----------|------|
| Linear KF | Linear model, Gaussian noise | Cheapest, exact |
| Extended (EKF) | Mildly nonlinear, Jacobians available | Linearization error; test the Jacobian numerically |
| Unscented (UKF) | Strong nonlinearity, no Jacobians | More compute, tuning of sigma-point spread |

Prove an EKF or UKF first on a case where it reduces to the linear filter, where the exact answer is known.

## Tuning `Q` and `R`

- `R` from the sensor: measured standard deviation squared ([noise-calibration.md](noise-calibration.md)).
- `Q` from the unmodelled motion: for a constant-velocity model with white acceleration of std `sigma_a`, `Q = sigma_a^2 [[dt^4/4, dt^3/2], [dt^3/2, dt^2]]`.
- Tune on simulated data from the same model first; then on recordings.

## Validation (the filter running proves nothing)

1. **Ground truth**: simulate truth plus measurements, compare errors. Measured: position RMSE 0.529 m against 2.009 m for the raw measurement.
2. **Closed form**: the scalar random-walk steady-state gain `K = P-/(P- + R)` with `P- = (Q + sqrt(Q^2 + 4QR))/2`; measured iterated 0.095125 against closed form 0.095125.
3. **NEES**: `e' P^-1 e` averaged over runs equals the state dimension if `Q`, `R` and the model match reality. Measured 2.044 for a 2-state filter over 45000 samples. Far above: over-confident. Far below: too pessimistic.
4. **NIS** for real data without truth: `y' S^-1 y` averages the measurement dimension; also check the innovations are white (no autocorrelation).

## Pitfalls

- Divergence from a covariance that shrinks to zero while the model is wrong: add process noise, or use the Joseph form and monitor NIS.
- Wrong time step with irregular timestamps: recompute `F` and `Q` from the actual `dt` each step.
- Outliers: gate on the innovation (reject when `y'S^-1y` exceeds a chi-square threshold).
- Python references (filterpy 2.0.0, pykalman) exist; treat them as optional, pinned and cross-checked against this proof (requires uv).
