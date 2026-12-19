---
name: change-detection
description: CUSUM and EWMA change detection - tabular CUSUM with k and h, EWMA with lambda and control limits, robust (clipped) residual input, NIST known-answer examples, detection delay
when-to-use: A level shift or slow drift must be caught, which a point score misses because each point looks normal
---

# Change Detection (CUSUM, EWMA)

Verified: 2026-12-17 | Sources: NIST e-Handbook 6.3.2.3 CUSUM Control Charts (https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc323.htm) and 6.3.2.4 EWMA Control Charts (https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc324.htm); both examples reproduced by [robust-detector-ts.md](templates/robust-detector-ts.md) (bun 1.4.5).

## Why

A shift of 2 noise sd gives modified z-scores around 1.3: no single point crosses 3.5, yet the system has changed. Accumulating evidence over time catches it. NIST states that CUSUM beats Shewhart (one-point) charts for shifts of 2 sigma or less.

## Tabular CUSUM

```
S_hi(i) = max(0, S_hi(i-1) + x_i - mu0 - k)
S_lo(i) = max(0, S_lo(i-1) + mu0 - k - x_i)        alarm when either exceeds h
```

- `k` is half the shift you want to catch (in data units, or in sd units on standardised residuals). The rule of thumb NIST cites from Montgomery is k = delta/2 and h about 4 or 5 sd.
- Known answer: on the NIST example (mu0 325, k 0.3175, h 4.1959) the first signal is at group 14. The template checks this before touching any other data.
- Reset after an alarm (as the template does), or keep accumulating and report the episode. Resetting re-alarms every few points during a long shift: the template's 31 test alerts are mostly this. Count incidents, not re-alarms, against the alert budget.
- Feed residuals clipped at about ±4 sd. Unclipped, one huge spike trips the CUSUM alone, and the spike is already caught by the point detector.

## EWMA

`EWMA_t = lambda Y_t + (1 - lambda) EWMA_{t-1}`, with EWMA_0 the historical mean (Roberts 1959, via NIST).

- lambda is usually 0.2-0.3 (Hunter 1986). A small lambda remembers longer and catches slow drift; lambda = 1 degrades to a Shewhart chart.
- Limits: `EWMA_0 ± L s sqrt(lambda / (2 - lambda))`, with L = 3 or taken from the Lucas and Saccucci tables. This assumes independent, normal data, which logs rarely are. Calibrate L on clean history instead ([alert-budget.md](alert-budget.md)).
- Known answer: NIST example with EWMA_0 = 50, lambda 0.3 and data 52.0, 47.0, 53.0, 49.3, 50.1 gives 50.60, 49.52, 50.56, 50.18, 50.16. The template checks this to 2 decimals.

## Which one

| Situation | Use |
|-----------|-----|
| You know the size of shift that matters (for example +20 % traffic) | CUSUM with k = shift/2 |
| Slow drift, size unknown | EWMA, lambda 0.1-0.3 |
| Distribution change, not only mean (shape, variance) | compare a reference and a current window (two-sample KS statistic, or population stability index on fixed bins). These are hand-written in stdlib; scipy's `ks_2samp` is uv tier and not verified here |

## Measuring it

Report the detection delay (time from the true change to the first alarm) next to the false alarm rate on clean data. A detector is only as good as that pair. In the template, a +2 sd shift is caught after 3 hours, at 0.57 alerts/day on the clean week (budget 1/day). Average run length tables (NIST 6.3.2.3.1) give the same pair in theory, under independence; measure it on your own data.

## Pitfalls

- Autocorrelated residuals (minute-level metrics) inflate false alarms. Aggregate to a coarser window, or model the autocorrelation first (science-statistics-forecasting).
- A detector restarted at every deploy forgets its state. Persist S_hi, S_lo or the EWMA value.
