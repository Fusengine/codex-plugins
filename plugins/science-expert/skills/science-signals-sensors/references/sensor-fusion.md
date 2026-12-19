---
name: sensor-fusion
description: Complementary filters, IMU and GPS fusion, timestamp alignment and the checks that show a fusion is better than its inputs
when-to-use: Combining two or more sensors, or aligning data from different clocks
---

# Sensor Fusion

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Kalman_filter. Numbers from [templates/complementary-filter.md](templates/complementary-filter.md) and [templates/kalman-filter.md](templates/kalman-filter.md), executed 2026-12-17.

## Choose by what each sensor is good at

| Pair | Good at | Bad at | Fusion |
|------|---------|--------|--------|
| Gyroscope + accelerometer | Gyro: smooth short term. Accelerometer: absolute tilt | Gyro drifts; accelerometer is noisy and sees linear acceleration | Complementary filter (one axis, small angles) or Kalman |
| IMU + GPS | IMU: high rate, smooth. GPS: absolute position | IMU integrates error; GPS is slow and noisy | Kalman filter with IMU as the process model |
| Two position sources | Redundancy | Different clocks and frames | Weighted by covariance |

## Complementary filter

`angle = a * (angle + gyro * dt) + (1 - a) * accel_angle`, time constant `tau = a * dt / (1 - a)`. Measured: RMS error gyro only 0.761 rad, accelerometer only 0.100 rad, fused 0.015 rad; the residual from a constant gyro bias is about `bias * tau` (0.010 rad predicted). Larger `a` trusts the gyro longer.

## Time alignment

- Use timestamps from one clock; a constant offset between sensors looks like a bias or a lag.
- Estimate the offset by cross-correlating a quantity both sensors see (for example gyro rate against differentiated accelerometer angle) and check the peak is sharp.
- Interpolate to a common grid only after that, and keep the rule recorded.

## Frames

Every sensor reading lives in the sensor frame. Rotate into the body or world frame with a stated convention ([`science-physics-simulation`](../../science-physics-simulation/references/rotations-3d.md)); coordinate datums and projections belong to `science-units-geodesy`. For 3D attitude use quaternions, not Euler angles.

## Proof that a fusion works

1. Simulate truth and both sensors with the measured noise; the fused error must beat each input.
2. Break it on purpose (bias, delay, dropout) and check the error grows as predicted.
3. Only then run recorded data, and report the error against any independent reference available; otherwise state "no ground truth".

Platform sensor APIs (CoreMotion, camera, audio on Apple platforms) are covered by `media-vision` and the platform skills, not here. Pipelines that collect and alert on metrics are covered by `devops-observability`.
