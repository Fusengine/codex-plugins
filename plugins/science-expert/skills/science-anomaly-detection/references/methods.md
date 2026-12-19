---
name: methods
description: Choice table for anomaly detection by data shape - point, contextual and collective anomalies, robust scores, seasonal baselines, change detection, rate tails, isolation forest, rare categories
when-to-use: Before choosing a detector, or when a detector fires on the wrong things
---

# Choosing a Method

Verified: 2026-12-17 | Sources: NIST/SEMATECH e-Handbook 1.3.5.17 (https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm), 6.3.2.3 (https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc323.htm), 6.3.2.4 (https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc324.htm); scikit-learn outlier vs novelty detection (https://scikit-learn.org/stable/modules/outlier_detection.html); measured in the templates of this skill.

## Three kinds of anomaly

| Kind | Example | Why a plain threshold misses it |
|------|---------|--------------------------------|
| Point | one hour with 3x the traffic | it does not miss it, as long as the baseline is robust |
| Contextual | 200 logins at 03:00, normal at 10:00 | the value is normal globally, abnormal for its hour or its user |
| Collective | 25 accounts failing once each from one IP | each event is normal, the group is not |

Name the kind first. Most failed detectors answered a point question about a contextual or collective anomaly.

## Choice table

| Data shape | First method | Reference | Template |
|------------|--------------|-----------|----------|
| One numeric series, no season | median/MAD modified z-score | [robust-baselines.md](robust-baselines.md) | [robust-detector-ts.md](templates/robust-detector-ts.md) |
| Series with a daily or weekly season | per-phase median profile, then robust z on the residual; Holt-Winters residual when trend matters | [robust-baselines.md](robust-baselines.md) | same |
| Small persistent shift or drift | CUSUM (shift size known) or EWMA (gradual drift) | [change-detection.md](change-detection.md) | same |
| Counts of events per window | rate per key and window against its history; Poisson tail when counts are low | [robust-baselines.md](robust-baselines.md) | [login-anomaly-ts.md](templates/login-anomaly-ts.md) |
| Several numeric features per row, no labels | isolation forest | [isolation-forest.md](isolation-forest.md) | [isolation-forest-ts.md](templates/isolation-forest-ts.md) |
| Categories (country, device, ASN) per user | "first seen for this user" with a cold-start period | [login-security.md](login-security.md) | - |
| Logins and authentication events | the login feature catalogue | [login-security.md](login-security.md) | [login-anomaly-ts.md](templates/login-anomaly-ts.md) |

Start with the simplest row that matches. A robust score per context is explainable ("4.2 MAD above this user's usual hour"). An isolation forest score is not. Move to a model only when the simple detector is measured and falls short ([evaluation.md](evaluation.md)).

## Outlier detection or novelty detection

scikit-learn draws a line between them. In outlier detection, the training data already contains anomalies. In novelty detection, the training data is clean and new points are scored. Security logs are almost always the first case: yesterday's log may already hold an attack. This has two consequences:
- Prefer medians and MADs to means and standard deviations, because one burst in history drags a mean.
- Do not call a tuning window "clean" without looking at it. Inspect its top-scored events before using it as a baseline.

## What every method needs

1. A baseline fitted on a window strictly before the evaluated one.
2. A threshold chosen from an alert budget on clean history ([alert-budget.md](alert-budget.md)), not a textbook constant alone.
3. A known-answer test of the code (NIST examples, injected anomalies) and a negative control: the detector must fail when its assumption is broken.

## Not here

- Alert rules in Prometheus, Loki or a SIEM, and their routing: hand a rule spec (expression, threshold, expected alerts per day) to `$devops-expert:devops-observability`.
- Sensor fusion and state estimation: science-signals-sensors.
- Forecasting itself: science-statistics-forecasting.
