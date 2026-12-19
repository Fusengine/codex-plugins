---
name: metrics
description: Choosing the metric from the decision cost - ROC-AUC against PR-AUC (average precision), precision@k, recall at a budget, Brier and log loss, hit-rate@k, silhouette and adjusted Rand index - with exact definitions and known answers
when-to-use: Choosing what to report for a classifier, ranker, recommender or clustering; checking a metric implementation
keywords: PR-AUC, average precision, ROC-AUC, precision at k, hit rate, Brier, log loss, silhouette, adjusted Rand index, imbalanced
priority: high
related: protocol.md, calibration-thresholds.md, baselines.md, templates/eval-core-ts.md
---

# Metrics

**Load when:** deciding which number will judge a model.

Verified: 2026-12-17 | Sources: https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html (AP = sum_n (R_n - R_{n-1}) P_n, not interpolated; trapezoidal area "can be too optimistic"; example 0.83), https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_rand_score.html (examples 1.0, 0.57, -0.5; bounded below by -0.5), https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html (mean squared difference, strictly proper; example 0.0375).

---

## Pick by question

| Question the decision asks | Metric | Notes |
|----------------------------|--------|-------|
| Can we rank the rare positives above the rest? | **PR-AUC (average precision)** | baseline = positive rate; use it when positives are rare |
| Same, classes balanced | ROC-AUC | baseline 0.5; with rare positives it stays high while precision is poor, so do not use it alone there |
| We can review k cases a day | **precision@k**, recall@k | k from the team's capacity, not from the data |
| We accept N false alarms a day | recall at that budget | threshold set on validation from the budget |
| Are the probabilities usable as probabilities? | Brier score, log loss, reliability table | [calibration-thresholds.md](calibration-thresholds.md) |
| Recommendation | hit-rate@k (held-out item in top k), precision@k, coverage | per user, then averaged; baseline popularity |
| Clustering against known labels | adjusted Rand index | 1 identical, about 0 random, negative is worse than random |
| Clustering without labels | silhouette (mean of (b - a) / max(a, b)) | compare with the same score on structureless data |
| Regression / forecasting | MAE, MASE | owned by [forecast-evaluation.md](../../science-statistics-forecasting/references/forecast-evaluation.md) |

Accuracy is reported only next to the majority-class accuracy and never alone on imbalanced data.

## Definitions to implement exactly

- **Average precision**: sort by score descending; at each distinct score, recall `R_n` and precision `P_n`; sum `(R_n - R_{n-1}) * P_n`. Tied scores form one threshold, so a constant score gives exactly the positive rate. Known answer: labels `[0, 0, 1, 1]`, scores `[0.1, 0.4, 0.35, 0.8]` give 5/6 = 0.8333 (scikit-learn shows 0.83). Implementation: [eval-core-ts.md](templates/eval-core-ts.md).
- **Chance level of AP**: for N rows with P positives, a random ranking has expected AP `(H_N + (P - 1)/(N - 1) * (N - H_N)) / N` where `H_N` is the N-th harmonic number; it exceeds the positive rate on small sets (0.1611 against 0.1400 at N = 200, P = 28).
- **Brier score** (binary): `mean((p_i - y_i)^2)`; constant forecast p on a set with rate p scores p(1 - p). Known answer: labels `[0, 1, 1, 0]`, probabilities `[0.1, 0.9, 0.8, 0.3]` give 0.0375.
- **Log loss**: `-mean(y log p + (1 - y) log(1 - p))`; compute with `log1p` and the stable sigmoid on logits to avoid `log(0)` ([conditioning-stability.md](../../science-numerics/references/conditioning-stability.md)).
- **Adjusted Rand index**: from the contingency table, `(index - expected) / (max - expected)` with pair counts; known answers in [segment-kmeans-ts.md](templates/segment-kmeans-ts.md).

## Intervals

Every metric with a 95% interval: bootstrap over test rows (or over users when rows are grouped: resample users, keep their rows together), seeded, 2000 resamples ([resampling.md](../../science-statistics-forecasting/references/resampling.md)). Compare models with a paired interval on the same resamples or the same users, not by checking whether two separate intervals overlap.

## Traps

- Trapezoidal area under the PR curve is optimistic; use the step definition above.
- Averaging per-segment metrics hides a weak segment; report the worst segment too.
- A metric computed on validation after tuning there is optimistic; only the single test scoring is the estimate.
