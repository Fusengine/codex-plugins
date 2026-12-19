---
name: evaluation
description: Evaluating anomaly detectors - time split with a sealed test window, injection protocol, per-attack recall, precision, precision@k, PR-AUC, alerts per day, detection time, and the three negative controls
when-to-use: Before claiming a detector works, and whenever a detector or threshold changes
---

# Evaluating a Detector

Verified: 2026-12-17 | Sources: scikit-learn average precision definition (https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html) and time-ordered splits (https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html), both read via the research report of 2026-12-17; protocol executed in the three templates of this skill (bun 1.4.5).

## Split before looking

The honest evaluation protocol of the data-scientist agent lives in [protocol.md](../../science-ml-modelling/references/protocol.md) (science-ml-modelling, section "2. Split before looking"). Detection follows it with the time split:

| Window | Use |
|--------|-----|
| Fit / tuning (oldest) | baselines, profiles, thresholds from the alert budget |
| Clean holdout | alerts per day against the budget (control a) |
| Test (newest, sealed) | injected or labelled anomalies, scored once |

Never shuffle time-ordered logs. At split time, print a sha256 of the test rows. Re-check it at the end. Record which window was used for tuning, and reject any tuning window that overlaps the test window (control c). Tuning on the test week tunes the threshold to the very attacks you claim to detect.

## Injection protocol (when there are no labels)

1. Generate or replay clean data and inject anomalies of known kind, size, start and end (ground truth).
2. Inject at several sizes, from obvious down to the edge of detectability. A detector tested only on loud anomalies has an unknown limit.
3. Keep the injection seed and parameters in the report.
4. Injected recall measures the wiring and the sensitivity to that pattern. It is not recall on real attackers. Say so.

## Metrics

| Metric | Definition | Why |
|--------|------------|-----|
| Per-kind recall | detected injected anomalies / injected, per kind | one kind can fail while the average looks fine |
| Detection time | first matching alert minus the true start | a detection after the damage is done is a miss |
| Alerts per day on clean data | alerts / clean days | the cost that decides whether anyone reads the alerts |
| Precision | true alerts / all alerts in the test window | depends on the base rate: injected test weeks are richer in attacks than reality |
| Precision@k | true alerts among the k highest scores | what an analyst who reads k alerts sees |
| Average precision (PR-AUC) | sum over thresholds of (R_n - R_{n-1}) P_n, not interpolated (scikit-learn); reuse `averagePrecision` of [eval-core-ts.md](../../science-ml-modelling/references/templates/eval-core-ts.md) (ties form one threshold, known answer checked), never a second implementation | threshold-free ranking quality on labelled data; avoid ROC-AUC alone on rare events |

Never report accuracy on anomaly data: with 0.1 % anomalies, "never alert" scores 99.9 %. Attach an interval to rates estimated from few events. Bootstrap by day, not by event, because events within a day are dependent; resampling lives in science-statistics-forecasting.

## Negative controls (executed, must fail as intended)

| Control | What is broken | Expected result | Where |
|---------|----------------|-----------------|-------|
| (a) clean data only | no anomaly present | alerts per day within the budget | both detector templates |
| (b) shuffled timestamps | time order destroyed | the seasonal known-answer check fails, exit 1 | `robust-detector.ts --shuffle` |
| (c) tuned on the test week | split violated | the split-hash guard rejects, exit 1 | `login-anomaly.ts --tune-on-test` |

Also, in [isolation-forest-ts.md](templates/isolation-forest-ts.md), a deliberate sign bug must be rejected by the property tests. A control that passes when its assumption is broken proves the check checks nothing.

## Report

Seed, windows with dates and row counts, sealed hash, thresholds and how they were chosen, the metrics above per kind, the three control results, and what was not tested (attack kinds, sizes, real traffic). Each figure carries its provenance line ([provenance-format.md](../../science-compute-verify/references/provenance-format.md)).
