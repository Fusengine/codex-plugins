---
name: science-anomaly-detection
description: Use when logs, events or time series must reveal what is abnormal - suspicious logins (password spraying, brute-force bursts, impossible travel, new device or country), traffic or error spikes, level shifts and drift, fraud-like patterns, rare categories - with robust baselines (median/MAD, seasonal profiles), CUSUM and EWMA change detection, an own seeded isolation forest, thresholds set from an alert budget, and recall, precision@k, alerts per day and detection time measured on a sealed time split; proven with Bun + TypeScript, scikit-learn only as an optional uv tier. An anomaly score is not a security verdict. Not for SIEM/Prometheus alert rules and routing (devops-observability), code audits or incident verdicts (security-expert), sensor fusion (science-signals-sensors) or forecasting itself (science-statistics-forecasting).
---

<objective>
Finds what is abnormal in the user's own logs, events and series, and measures how well it does so.
Robust baselines, change detection and an own isolation forest are tuned to a stated alert budget
on clean history, then evaluated once on a sealed, time-split test window with injected or labelled
anomalies. Every detector ships with known-answer tests and negative controls that are executed.
Not covered: alert rule syntax and routing, security verdicts, sensor fusion, forecasting models.
</objective>

# Anomaly Detection

## Agent Workflow (mandatory)

Before any detection work, launch in parallel (single message, one `spawn_agent` call each; helpers only):

1. **explore-codebase** - find the log formats, existing detectors, seeds and where alerts go
2. **research-expert** - re-check library versions and method definitions at official sources

Then confirm each library call with `mcp__context7__query-docs`. Detect the runtime (`command -v bun python3 uv`) per [runtime-detection.md](../science-compute-verify/references/runtime-detection.md). Write every figure as a provenance line per [provenance-format.md](../science-compute-verify/references/provenance-format.md). After writing files in a repo, run **sniper**.

---

## Overview

| Question | Method | Reference |
|----------|--------|-----------|
| Which detector fits this data? | choice table by data shape | [methods.md](references/methods.md) |
| Is this point abnormal for its hour or user? | median/MAD, seasonal profile, count tail | [robust-baselines.md](references/robust-baselines.md) |
| Did the level shift or drift? | CUSUM, EWMA | [change-detection.md](references/change-detection.md) |
| Unusual combination of several features? | isolation forest | [isolation-forest.md](references/isolation-forest.md) |
| Suspicious logins? | spraying, bursts, impossible travel, new context | [login-security.md](references/login-security.md) |
| Where to put the threshold? | alert budget on clean history | [alert-budget.md](references/alert-budget.md) |
| Does it work? | sealed time split, injection, metrics, controls | [evaluation.md](references/evaluation.md) |
| Needs scikit-learn | only if `uv` exists | [uv-tier.md](references/uv-tier.md) |

---

## Critical Rules

1. **An anomaly score is not a security verdict.** Alerts are evidence (observation, baseline, score, threshold, expected false alarms). Incident, compromise and lockout decisions go to `security-expert`.
2. **Robust baselines fitted strictly before the scored window.** Use medians and MADs, not means, because history may already contain attacks.
3. **Thresholds come from an alert budget** (alerts per day someone can read), set on clean history and checked on a second clean window. A textbook constant alone is not a threshold.
4. **Sealed time split:** print the test-window hash at split time, re-check it at the end, and reject tuning that touches the test window. Never shuffle time-ordered logs.
5. **Known answers before real data** (the NIST CUSUM and EWMA examples, a known seasonal profile, planted outliers). **Negative controls executed:** clean data stays within the budget, shuffled timestamps fail the seasonal check, tuning on the test week is rejected.
6. **Report per-kind recall, detection time, precision@k and alerts per day on clean data**, never accuracy. Injected recall is a wiring check, not recall on real attackers.
7. **Seasonal and forecasting models are loaded from science-statistics-forecasting** (Holt-Winters residuals), not rewritten; geodesic distance from science-units-geodesy's library.
8. **Bun first, `python3` stdlib second, uv last and optional;** never install uv. A scikit-learn-only result without uv is `not verified - needs uv for scikit-learn`.
9. **User data stays local;** examples use seeded synthetic data, fictional users and RFC 5737 addresses; reports use pseudonymised identifiers.

---

## Architecture

```
scratch/detect/<topic>.ts       # Bun script: data or seeded generator + detector + controls + printed metrics
scratch/detect/<topic>.test.ts  # property tests (fast-check 5, fixed seed) for an own algorithm
data/                           # inputs, never committed when private
```

Each script prints its seed, windows, sealed hash, thresholds and metrics, and exits non-zero when a check or a control fails.

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (route A, executed here)"
fast-check: "5.0.0 (2026-12-16; property tests of the isolation forest, executed here)"
geographiclib-geodesic: "2.2.0 (2025-08-22, MIT; impossible-travel distance, executed here)"
python: "3.9.6 stdlib (route B: statistics.median, math; no template needs it)"
scikit-learn: "1.10.0 (PyPI 2026-12-09; optional uv tier, needs Python >=3.12, not executed here)"
isolation-forest: "0.0.9 (npm, last published 2021-08-01; stale, not used)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Methods** | [methods.md](references/methods.md) | choosing a detector by data shape |
| **Robust baselines** | [robust-baselines.md](references/robust-baselines.md) | MAD, IQR, seasonal profile, counts |
| **Change detection** | [change-detection.md](references/change-detection.md) | CUSUM, EWMA, detection delay |
| **Isolation forest** | [isolation-forest.md](references/isolation-forest.md) | multivariate, unlabelled rows |
| **Login security** | [login-security.md](references/login-security.md) | authentication logs, cold start, privacy, hand-offs |
| **Alert budget** | [alert-budget.md](references/alert-budget.md) | thresholds, hand-off rule spec |
| **Evaluation** | [evaluation.md](references/evaluation.md) | split, injection, metrics, negative controls |
| **uv tier** | [uv-tier.md](references/uv-tier.md) | scikit-learn differential, not executed here |

### Templates

| Template | When to Use |
|----------|-------------|
| [robust-detector-ts.md](references/templates/robust-detector-ts.md) | Seasonal MAD + robust CUSUM on a series, NIST known answers, controls (a) and (b) |
| [isolation-forest-ts.md](references/templates/isolation-forest-ts.md) | Own isolation forest with property tests and a mutation control |
| [login-log-ts.md](references/templates/login-log-ts.md) | Seeded synthetic login log with injected attacks and ground truth |
| [login-anomaly-ts.md](references/templates/login-anomaly-ts.md) | Spraying, burst and impossible-travel detectors, alert budget, controls (a) and (c) |

---

## Quick Reference

```bash
command -v bun python3 uv                                   # route detection, never install what is missing
bun run robust-detector.ts && bun run robust-detector.ts --shuffle   # second run must exit 1
bun add --exact fast-check@5.0.0 && bun test iforest.test.ts
bun add --exact geographiclib-geodesic@2.2.0 && bun run login-anomaly.ts
bun run login-anomaly.ts --tune-on-test                     # must exit 1
```

---

## Best Practices

### DO
- Name the anomaly kind (point, contextual, collective) before choosing a method
- State the alert budget and show alerts per day on a clean window next to recall
- Inject anomalies at several sizes, down to the edge of detection
- Hand alert rules to their owner as a spec: feature, key, window, threshold, expected alerts/day

### DON'T
- Call an alert an attack, or lock accounts on a score alone
- Tune a threshold on the window you report
- Trust a stale npm detector without a differential against a reference
- Commit or print real login exports, user names or IP addresses

---

## Related skills

- science-statistics-forecasting
- science-units-geodesy
- science-compute-verify
- science-differential-testing
- science-data-preparation
- science-ml-modelling
- $devops-expert:devops-observability
- $typescript-expert:ts-runtime-bun
