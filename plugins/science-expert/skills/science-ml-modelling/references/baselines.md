---
name: baselines
description: The baseline every model must beat, per task - majority class, prior probability, popularity, seasonal naive, fixed threshold, one-feature rule - and how to compare against it with an interval
when-to-use: Before training any model; when a stakeholder asks whether the model is worth it
keywords: baseline, majority class, popularity, seasonal naive, dummy classifier, one rule
priority: high
related: protocol.md, metrics.md
---

# Baselines

**Load when:** a model result is about to be reported, or a model is about to be built.

Verified: 2026-12-17 | Sources: majority-class PR-AUC and popularity hit rate measured by [classify-honest-ts.md](templates/classify-honest-ts.md) and [recommend-cooccurrence-ts.md](templates/recommend-cooccurrence-ts.md); research probe (2026-12-17): Gaussian naive Bayes on UCI Iris 0.94 holdout accuracy against a 0.35 majority baseline; seasonal naive and MASE in [forecast-evaluation.md](../../science-statistics-forecasting/references/forecast-evaluation.md).

---

## Why

A score has no meaning alone: 0.49 PR-AUC is excellent when positives are 1% and poor when they are 45%. The baseline turns the score into "how much better than doing nothing clever". It also catches broken pipelines: a model below its baseline is usually a bug, not a weak model.

## Per task

| Task | Baseline | Its score |
|------|----------|-----------|
| Binary classification, ranking | constant score (majority class / prior) | PR-AUC = positive rate (0.125 on the template's test month); ROC-AUC = 0.5 |
| Probabilities | the training positive rate for everyone | Brier = p(1 - p) on a set with rate p (0.1094 on the template's test month) |
| Classification with an obvious signal | one-feature rule ("more than 3 tickets") | measure it like the model |
| Recommendation | most popular unseen items | hit-rate@10 0.4157 in the template |
| Segmentation | no segments (one group), or a business rule (RFM quantile cells) | silhouette threshold set before the run |
| Forecast | naive, seasonal naive | MASE 1 at the chosen scale ([forecast-evaluation.md](../../science-statistics-forecasting/references/forecast-evaluation.md)) |
| Detector | fixed threshold on the raw count, chosen on clean history | alerts per day, recall on injected events |

## Comparing

- Same split, same test rows, same metric for model and baseline.
- The claim is "the model beats the baseline" only when the interval of the model's score excludes the baseline's score (classifier: [0.3103, 0.6869] excludes 0.125), or when the interval of a paired difference excludes 0 (recommender: [0.2041, 0.3131]).
- Report both numbers in the same table, the baseline first.
- When the margin is small, also state the cost of running the model (data pipeline, monitoring, explanation burden); a small gain may not pay for it.

## The one-feature check

If a single feature alone gets close to the full model, the model adds little, and a one-feature rule is easier to explain and monitor. If a single feature alone gets close to perfect, suspect leakage first ([protocol.md](protocol.md), step 4).
