---
name: linear-models
description: Logistic regression for classification and churn propensity - stable sigmoid and log loss, standardisation fitted on train, L2 strength and its mapping to scikit-learn's alpha, separable data, reading coefficients, known-answer checks
when-to-use: A first, explainable classifier or propensity score is needed; a hand implementation must be checked
keywords: logistic regression, L2, gradient descent, standardisation, coefficients, churn propensity, separable data
priority: medium
related: protocol.md, calibration-thresholds.md, templates/classify-honest-ts.md, uv-tier.md
---

# Linear Models

**Load when:** building or checking a logistic regression; choosing between it and something more complex.

Verified: 2026-12-17 | Sources: https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html (scikit-learn 1.10: objective `1/n * sum logloss + 0.5 * alpha * (1 - l1_ratio) / n * ||w||^2 + ...`; `alpha` default 1.0; `C` deprecated in 1.10, `alpha` equals `1/C`); behaviour measured by [classify-honest-ts.md](templates/classify-honest-ts.md), 2026-12-17. Linear regression with diagnostics is owned by [regression.md](../../science-statistics-forecasting/references/regression.md).

---

## Why start here

Logistic regression is the strong default for tabular classification with a few dozen features: fast, deterministic with full-batch gradient descent, probabilities that are often close to calibrated, and coefficients a stakeholder can read. A more complex model must beat it on the same split, with an interval, to earn its place.

## Implementation rules (the template follows them)

- **Standardise** each feature with the training mean and standard deviation; store them in the model and reuse them for every prediction. A zero deviation becomes 1 (constant feature).
- **Stable sigmoid**: `1 / (1 + exp(-z))` for `z >= 0`, `exp(z) / (1 + exp(z))` otherwise; log loss from logits with `log1p` ([conditioning-stability.md](../../science-numerics/references/conditioning-stability.md)).
- **L2 on weights, not on the intercept.** The template minimises `mean(logloss) + (lambda / 2) * ||w||^2`; scikit-learn 1.10's objective puts `alpha / n` where the template has `lambda`, so `alpha = lambda * n_train` when comparing the two.
- **Full-batch gradient descent** with a fixed step count gives identical results across runs and across runtimes (the Bun and Python ports agree bit for bit). The template uses a step of 1 and 200 steps on standardised features; check convergence on your data by doubling the steps and comparing the validation metric (not measured here).
- **Tune lambda on validation only** (the template tries 0, 0.01, 0.1, 1).

## Known-answer checks

- Data separable by a known linear rule: validation AP must be about 1 (measured 1.0000) and coefficient signs must match the rule (measured `1,-1,-1,1` for tickets +, logins -, tenure -, basic plan +).
- Without L2, separable data drives weights to infinity: the loss keeps falling; cap the steps or add L2, and do not read those coefficients as effect sizes.

## Reading coefficients

- On standardised features, a coefficient is the change in log-odds per one standard deviation of the feature, holding the others fixed.
- Correlated features share and swap weight; a sign can flip without changing predictions. Report coefficients with a bootstrap interval over groups (users) before interpreting them, or report none.
- A coefficient is association, not cause: "more tickets, more churn" does not mean fewer tickets would retain anyone.

## When it is not enough

Strong interactions or thresholds (only basic-plan users with many tickets churn) need either hand-built interaction features or a tree ([trees-knn-bayes.md](trees-knn-bayes.md)). Try the tree on the same split; keep the logistic model if the tree's interval does not clear it.
