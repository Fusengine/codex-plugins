---
name: missing-duplicates
description: Reporting missing values, exact and conflicting duplicates and outliers - counted with a reason, imputed only on training data, flagged rather than deleted
when-to-use: Cleaning any table before a profile, a detector or a model
keywords: missing values, imputation, duplicates, conflicting keys, outliers, modified z-score, MAD
related: schema-and-types.md, joins.md, exploratory-profile.md
---

# Missing values, duplicates and outliers

Verified: 2026-12-17 | Sources: modified z-score and the 3.5 cut-off, Iglewicz and Hoaglin, NIST/SEMATECH e-Handbook https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm; leakage through preprocessing, https://scikit-learn.org/stable/common_pitfalls.html; templates of this skill executed 2026-12-17.

## Missing values

1. **Report before acting**: count per column, share, and whether missingness depends on another column (missing amounts concentrated on one channel or one month is a finding, not noise).
2. **Do not assume missing completely at random.** A blank amount may mean a free order, a failed payment or an export bug: ask or state the assumption.
3. **Impute on training data only.** A mean, median or mode computed on the whole table and written into the test rows leaks the test set into training. Fit the imputer on train, apply the same fitted value to validation, test and production; the split rule lives in the modelling protocol (`science-ml-modelling`, `references/protocol.md`).
4. Keep a `was_missing` indicator when the imputed column enters a model: the fact of missingness is often predictive.
5. Statistics on a column with missing values say which rows they use (the templates: mean over 192 non-missing of 200 kept rows).

## Duplicates

| Kind | Detection | Action |
|------|-----------|--------|
| Exact duplicate row | same bytes (Bun template) or same parsed tuple (Python template) after an earlier occurrence | drop, reason `duplicate`, keep the first |
| Conflicting key | same primary key, different content | stop or drop both, reason `conflicting_key`: which version is true is not a data question |
| Near duplicate | same entity, small differences (case, whitespace, a timestamp a second apart) | report counts by rule; merge only with a stated rule |

A second load of the same export, a retry in an event pipeline, or a join that fans out ([joins.md](joins.md)) are the usual sources. Duplicates inflate counts and, worse, put the same entity on both sides of a train/test split.

## Outliers

Flag, never delete at this stage. The templates use the modified z-score

`M = 0.6745 * (x - median) / MAD`, flagged when `|M| > 3.5`

on integer cents (median and MAD in the same unit, so the ratio is unit-free). The two planted 4,999.00 orders are the only flags out of 192 amounts. The NIST handbook notes that a plain z-score is misleading at small n and that the 3.5 label marks potential outliers, not errors; it assumes roughly normal data, so for skewed amounts also report the count above fixed business limits.

When MAD is 0 (more than half the values identical), the modified z-score is undefined: report it and use a quantile rule instead.

## Order of the cleaning steps

The templates apply, per row: schema check (stop) → exact duplicate → timestamp → foreign key → keep. The order matters for the reason counts: a duplicated row with a bad timestamp is counted as a duplicate. State the order in the report so the counts can be reproduced.
