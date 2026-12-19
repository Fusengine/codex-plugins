---
name: isolation-forest
description: Isolation forest algorithm - random splits, subsample psi, height limit, path length, normaliser c(n), score 2^(-E[h]/c(psi)), its relation to scikit-learn score_samples, and when to use it
when-to-use: Several numeric features per row, no labels, and a robust per-feature score is not enough
---

# Isolation Forest

Verified: 2026-12-17 | Sources: Liu, Ting, Zhou, "Isolation Forest", IEEE ICDM 2008 (doi 10.1109/ICDM.2008.17, DOI page blocked by an anti-bot check, so the paper was not re-read here); scikit-learn `IsolationForest` API (https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html) and source `_average_path_length`, `max_depth`, `score_samples` (https://github.com/scikit-learn/scikit-learn/blob/main/sklearn/ensemble/_iforest.py); own implementation executed in [isolation-forest-ts.md](templates/isolation-forest-ts.md).

## Idea

Anomalies are few and different, so random axis-aligned cuts separate them from the rest in few steps. Grow many random trees and score each point by its average depth: short paths mean anomalous.

## Algorithm (as implemented in the template)

1. For each of t trees (default 100), draw psi rows without replacement (scikit-learn `max_samples='auto'` = min(256, n)).
2. Grow a tree: pick a random non-constant feature, cut at a uniform value between its min and max, and recurse. Stop at height limit `ceil(log2 psi)` (scikit-learn: `max_depth = ceil(log2(max(max_samples, 2)))`), at one row, or when the rows are identical.
3. Path length of x in a tree = depth of its leaf + c(size of the leaf). The c term accounts for the unbuilt subtree below the height limit.
4. `c(n) = 2 (ln(n-1) + 0.5772156649) - 2 (n-1)/n`, with c(2) = 1 and c(n<=1) = 0, the same special cases as scikit-learn `_average_path_length`. c(256) = 10.2448.
5. Score `s(x) = 2^(-E[h(x)] / c(psi))`, which lies in (0, 1]. Near 1 is anomalous; well below 0.5 is normal.

scikit-learn's `score_samples` returns the opposite of this score ("the lower, the more abnormal"), and `decision_function = score_samples - offset_`. With `contamination='auto'`, offset_ is -0.5. Negate before comparing with the template.

## Properties the template proves (fast-check 5, fixed seed)

| Property | Why it matters |
|----------|----------------|
| every score in (0, 1] | catches sign and normaliser bugs; the negative control flips the exponent and is rejected |
| a far point in the training data scores above every inlier | the core claim of the method |
| swapping feature columns changes scores by at most 0.03 at 1000 trees (measured max 0.0163) | ranks must not depend on column order; exact equality is impossible because the random draws change |
| same seed gives identical scores | reproducibility of every reported figure |

Plus a planted-outlier demo: all 6 planted points rank in the top 6 of 306.

## When to use, and when not

- Use it for several numeric features with no labels, when a combination is unusual while each feature alone is normal.
- Prefer per-feature robust scores when a human must read the reason for an alert ([robust-baselines.md](robust-baselines.md)).
- Features need comparable meaning, not comparable scale (cuts are per feature), but heavy-tailed raw counts dominate. Log-transform counts first.
- Categorical features do not fit axis cuts on arbitrary codes: encode them as frequencies, or use rare-category rules ([login-security.md](login-security.md)).
- High-dimensional data with few relevant features dilutes the signal: each tree mostly cuts irrelevant features.

## Libraries

- npm `isolation-forest` 0.0.9 (published 2021, single maintainer) and `ml-isolation-forest` 0.1.0 (2022): stale, not used. If you must use one, run a differential test against the template on the same data (science-differential-testing).
- scikit-learn 1.10.0 (`requires_python >=3.12`): the uv tier, not executed here ([uv-tier.md](uv-tier.md)). The template's own forest is the reference.

## Threshold

The score has no universal cut-off. scikit-learn's 0.5 offset is a convention. Choose the threshold from the alert budget on clean history ([alert-budget.md](alert-budget.md)) and evaluate on injected or labelled anomalies ([evaluation.md](evaluation.md)).
