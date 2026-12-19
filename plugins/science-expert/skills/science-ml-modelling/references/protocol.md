---
name: protocol
description: The honest-evaluation protocol for any model or detector built on the user's data - question and cost first, split before looking, sealed test set, baseline first, fit on train only, tune on validation only, test scored once, metric for the cost with an interval, executed negative controls
when-to-use: Before training anything, before reporting any model score, and when reviewing someone else's model result
keywords: honest evaluation, leakage, sealed test set, baseline, negative control, permutation, group split, time split
priority: critical
related: splits.md, baselines.md, metrics.md, calibration-thresholds.md, model-card.md, templates/classify-honest-ts.md
---

# The Honest-Evaluation Protocol

**Load when:** any model, score, segment or detector is about to be trained, tuned or reported.

Verified: 2026-12-17 | Sources: https://scikit-learn.org/stable/common_pitfalls.html (inconsistent preprocessing, data leakage: "information that would not be available at prediction time"), https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html, https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html, https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html; every number below measured by [classify-honest-ts.md](templates/classify-honest-ts.md), executed 2026-12-17.

A model score is a claim about data the model has not seen. Each step below removes one way that claim can be false while the code still runs and prints a good number. Skipping a step is allowed only if the report says which one and why.

---

## 1. Question and cost first

Write, before touching the data: the unit of prediction (a customer-month, a login, a basket), what is predicted, when the prediction is made (what is known at that moment), and the decision it drives. Then the cost: what a false alarm costs against a miss (a retention call against a lost customer; an analyst's ten minutes against a compromised account). The metric (step 5) and the threshold ([calibration-thresholds.md](calibration-thresholds.md)) follow from that cost; a metric chosen after seeing results is a choice made to look good.

## 2. Split before looking

Split before any exploration that could shape a feature, threshold or model choice; profile only the training part.

| Data | Split | Why |
|------|-------|-----|
| Dated rows (events, months, logs) | by time: train before validation before test | the model will always predict the future; a random split lets it peek |
| Several rows per user, account, device, store | by group: a group is on one side only | otherwise the model recognises the person, not the pattern |
| Both (the usual case) | by group and by time, as in the template | |
| Independent rows, rare class | stratified by class | keeps enough positives in each part |

Details and code: [splits.md](splits.md). Then **seal the test set**: hash its rows (SHA-256 of a canonical text form) at split time, print the hash, and re-check it immediately before the one scoring. A changed hash means someone edited, filtered or re-sampled the test set after seeing it, and the score is void. The template prints `sealed test sha256 24a44641c14fb598` at split and re-checks it before step 4.

Check the split, do not assume it: no group on both sides, the latest training timestamp before the earliest test timestamp. Negative control (c) proves the check works: splitting the same rows at random puts 742 of 1000 users on both sides and the script exits 1.

## 3. Baseline first

Compute the score of the simplest honest rule before any model: majority class (its PR-AUC equals the positive rate), popularity for recommendations, seasonal naive for series, a fixed threshold for detectors. A model that does not beat the baseline with an interval that excludes it is reported as not worth deploying. Catalogue: [baselines.md](baselines.md).

## 4. Fit on train, tune on validation, score test once

- Everything learned from data is learned on train only: scaling means and deviations, imputation values, category encodings, vocabulary, feature selection, thresholds. Apply the fitted transform unchanged to validation, test and production (`predict` in the template reuses the training mean and sd).
- Hyperparameters, feature sets and thresholds are chosen on validation (or by cross-validation inside train). The template tries four L2 strengths on validation only.
- The test set is scored once, with the chosen model, after the seal check. A second look at test followed by a change of anything makes test a validation set: report it as such, and seal a new test set from later data.

**Leakage screen.** Before tuning, score each feature alone on train. A single feature that ranks the label almost perfectly (AP above 0.9 here) is a leak until a domain reason is written down: an ID that encodes the outcome, a field filled after the event, an aggregate over a window that includes the future. Negative control (b) proves the screen works: a canary feature built from the label reaches AP 0.953 alone and the script exits 1.

## 5. Metric for the cost, with an interval

- Rare positives: PR-AUC (average precision), precision@k, alerts per day; never accuracy alone (99% accuracy is free when 1% are positive). [metrics.md](metrics.md).
- Probabilities that drive decisions: also the Brier score and a reliability table.
- Every score with a 95% interval and n: a percentile bootstrap over test rows (method owned by [resampling.md](../../science-statistics-forecasting/references/resampling.md)) or, for a mean of per-user differences, the normal interval of [inference.md](../../science-statistics-forecasting/references/inference.md). Measured: test PR-AUC 0.4892, 95% CI [0.3103, 0.6869] against a 0.1250 baseline, 200 test rows, 25 positives. The width is the honest message: 25 positives cannot pin the score down further.
- Forecast accuracy follows [forecast-evaluation.md](../../science-statistics-forecasting/references/forecast-evaluation.md) (rolling origin, MASE); it is not rebuilt here.

## 6. Negative controls

A check that has never been seen failing proves nothing. Each template runs its controls and shows them failing as intended:

| Control | What it proves | Measured |
|---------|----------------|----------|
| (a) Labels permuted | the metric and pipeline give chance when there is nothing to learn | mean AP over 200 permutations 0.1642 against the exact chance value 0.1611; real model 0.3703, p = 0.005 |
| (b) Leakage canary | the leakage screen catches a feature built from the label | AP 0.953 alone, exit 1 |
| (c) Random row split on grouped data | the group-overlap check catches a wrong split | 742 users on both sides, exit 1 |
| Shuffled baskets | a recommender's edge comes from co-purchase structure | edge +0.26 falls to +0.02, interval includes 0 |
| Structureless data | segmentation does not invent segments | silhouette 0.302 against 0.765 planted, below the 0.5 threshold |

On "chance": with few rows, a random ranking's expected AP is above the positive rate (0.1611 against 0.1400 for 200 rows and 28 positives); `chanceAp` in [eval-core-ts.md](templates/eval-core-ts.md) computes it exactly. Permute evaluation labels many times and compare the mean with that value. A single permutation of training labels followed by a refit is not a reliable control: with informative features, the random direction it learns can rank below chance (measured once with a draft of the template, same data and seed: AP 0.0896, interval [0.061, 0.129], against a positive rate of 0.14; the shipped script uses the evaluation-label permutation instead).

---

## Report

Write the result as a model card ([model-card.md](model-card.md)): question and cost, data hash and row counts, split method and sizes, sealed hash, baseline, model and chosen hyperparameters, metric with interval, seed, negative-control results, and every number with its provenance line ([provenance-format.md](../../science-compute-verify/references/provenance-format.md)).
