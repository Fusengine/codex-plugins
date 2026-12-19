---
name: calibration-thresholds
description: Making predicted probabilities trustworthy (reliability table, Brier score, recalibration on held-out data) and choosing the decision threshold from the cost of a false alarm against a miss, or from a review budget
when-to-use: A score will trigger an action (call, block, review), probabilities will be shown to people, or a threshold must be chosen
keywords: calibration, reliability diagram, Brier score, Platt scaling, isotonic, threshold, decision cost, alert budget
priority: high
related: metrics.md, protocol.md, linear-models.md
---

# Calibration and Thresholds

**Load when:** a probability or score turns into a decision.

Verified: 2026-12-17 | Sources: https://scikit-learn.org/stable/modules/calibration.html (reliability diagrams; Brier and log loss mix calibration, resolution and uncertainty, so "a lower Brier loss ... does not necessarily mean a better calibrated model"; `n_bins="cube_root"` sets ceil(n^(1/3)) bins), https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html (methods `sigmoid`, `isotonic`, `temperature`; an already fitted model is wrapped in `FrozenEstimator`, and fitting and calibration data must then be disjoint).

---

## Ranking is not calibration

A model can rank well and still say "0.08" for cases that turn positive 20% of the time. Ranking metrics (PR-AUC) do not see this; a decision that multiplies the probability by a cost does. The template shows it: validation chose strong L2 (`lambda 1`), test PR-AUC is 0.4892, yet the Brier score is 0.1032 against 0.1094 for the constant forecast, a small gain, because shrinkage pulls every probability toward the mean.

## Check

1. **Reliability table** on validation: bin predictions (deciles, or ceil(n^(1/3)) equal-count bins), and per bin print mean predicted probability, observed positive rate and count. Calibrated means the two columns agree within the bin's sampling error.
2. **Brier score** next to the constant-forecast Brier `p(1 - p)`; lower is better but it mixes calibration with discrimination, so read it with the table.
3. With few positives the table is noisy: report bin counts and do not recalibrate on 20 positives.

## Recalibrate (on data the model was not fitted on)

- **Platt (sigmoid)**: fit a one-feature logistic regression of the label on the model's logit, on the validation set. Two parameters; robust with little data. The template's `fitLogistic` does it with the logit as the only feature.
- **Isotonic**: monotone step function; needs more data (hundreds of positives) or it overfits.
- Then re-check the reliability table on a different part of the data (a second validation slice or cross-validation inside validation); never recalibrate on test.

## Threshold from the cost

With calibrated probability p, acting costs `c_FP` when wrong and not acting costs `c_FN` when the case is positive. Acting is cheaper when `p * c_FN > (1 - p) * c_FP`, that is when

```
p > c_FP / (c_FP + c_FN)
```

A missed churner worth 9 times a retention call gives a threshold of 0.1. This holds only for calibrated probabilities; with an uncalibrated score, choose the threshold that minimises total cost on validation directly (sum the cost over validation rows for each candidate threshold, pick the minimum), then report the cost on test once.

## Threshold from a budget

When the constraint is capacity ("20 reviews a day", "at most 5 alerts a day"), set the threshold at the score of the k-th highest case per day on validation (or on clean history for detectors), then report on test: alerts per day, precision at that threshold, recall. The anomaly-detection skill uses the same rule for alert budgets.

## Report

Threshold, how it was chosen (cost ratio or budget), the validation data used, and on test: precision, recall, alerts per period, expected cost against the baseline's cost, each with an interval.
