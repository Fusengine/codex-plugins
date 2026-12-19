---
name: noise-calibration
description: Sensor noise models, bias and scale-factor calibration, Allan variance and how to estimate noise parameters before filtering
when-to-use: Before tuning a filter, when a sensor drifts, or when specifying noise for a simulation
---

# Noise and Calibration

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Allan_variance. The complementary-filter figures come from [templates/complementary-filter.md](templates/complementary-filter.md), executed 2026-12-17.

## Error model of a sensor

`measured = scale * truth + bias + noise`, with bias slowly varying and noise approximately white. Each term is handled differently:

| Term | Estimate | Remove |
|------|----------|--------|
| Bias | Mean of a long still recording | Subtract; track slow change in the filter state |
| Scale factor | Compare with a known reference at two or more values | Divide |
| White noise | Standard deviation of a still recording | Averaging (variance falls as 1/N), filtering |
| Bias drift | Allan deviation slope | Fuse with another sensor (gyro with accelerometer) |

## Allan variance

Allan variance describes stability as a function of averaging time `tau`; plotted as deviation against `tau` on log axes, white noise has slope -1/2, the minimum marks the best averaging time and the bias instability floor, and rising slope marks random-walk and drift. Use it on a long still recording (hours for a gyro) to get noise density and bias instability, which feed `R` and `Q` of a Kalman filter. The overlapping estimator is the standard choice; prove your implementation on simulated white noise, where the slope must come out near -1/2.

## Effect of an uncorrected bias

In the complementary filter template a constant gyro bias of 0.02 rad/s makes gyro-only integration drift to an RMS error of 0.761 rad over 60 s, while the fused estimate keeps 0.015 rad (accelerometer alone 0.100 rad).

## Practice

- Record still data first, then moving data; keep both, with sample rate and temperature.
- Calibrate at the operating temperature when the datasheet shows a temperature coefficient.
- Never invent noise numbers: take them from a measurement or the datasheet, cited; otherwise write "assumed" and show a sensitivity run.
