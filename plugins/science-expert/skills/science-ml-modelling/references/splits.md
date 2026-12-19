---
name: splits
description: Choosing and checking a train/validation/test split - time, group, group plus time, stratified, rolling and group k-fold - with the checks that prove the split is right
when-to-use: Before any training; when data has dates, several rows per person or a rare class; when a score looks too good
keywords: train test split, time split, group split, stratified, cross-validation, TimeSeriesSplit, GroupKFold, overlap check
priority: high
related: protocol.md, templates/classify-honest-ts.md
---

# Splits

**Load when:** deciding how to separate training data from the data the model is judged on.

Verified: 2026-12-17 | Sources: https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html ("training on future data and evaluating on past data" is what other methods would do; successive training sets are supersets; `gap` excludes samples before each test set), https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html (each group in the test set exactly once), https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedGroupKFold.html.

---

## The question to ask

"When this model runs for real, what will it know, and about whom?" The split must recreate that situation. Production predicts next month for customers whose next month is unknown, often customers it never saw: so test on a later period, and on users absent from training when new users matter.

## Choices

| Split | Use when | How (template or library) |
|-------|----------|---------------------------|
| Time | rows have dates | everything before a cut date trains; after it tests; add a gap equal to the label horizon (a churn label defined over 30 days needs 30 days between train end and test start) |
| Group | several rows per user, account, device, store, patient | assign whole groups to one side (seeded shuffle of group IDs) |
| Group + time | the usual business table | groups to sides, and each side restricted to its period ([classify-honest-ts.md](templates/classify-honest-ts.md): train users months 1-4, validation users month 5, test users month 6) |
| Stratified | independent rows, rare class, small n | sample each class separately so each part keeps the positive rate |
| Rolling origin (time folds) | tuning on time series | expanding window, as `TimeSeriesSplit`; forecasting specifics in [forecast-evaluation.md](../../science-statistics-forecasting/references/forecast-evaluation.md) |
| Group k-fold | tuning with few groups | each group validates exactly once, as `GroupKFold`; `StratifiedGroupKFold` also keeps class shares |

Sizes: enough positives in validation and test to give a usable interval. With 25 test positives the template's PR-AUC interval is about 0.38 wide; if that is too wide for the decision, collect more history rather than shrink train.

## Checks that prove the split (run them, every time)

1. **Group overlap = 0**: count groups present in both train and test. The template's random-row control finds 742 of 1000 users on both sides and exits 1.
2. **Time order**: latest training timestamp before earliest test timestamp (and before it by the gap).
3. **Sealed test hash**: SHA-256 of the test rows at split time, printed, re-checked before scoring ([protocol.md](protocol.md), step 2).
4. **Class shares**: positive rate per part, printed; a part with almost no positives cannot be scored.
5. **Row conservation**: train + validation + test = rows kept; dropped rows counted by reason (the data-preparation skill owns that count).

## Traps

- Deduplicate before splitting: a duplicated row on both sides is a perfect memory test.
- Features computed over windows (rolling means, "tickets in the last 30 days") must end at the prediction time of each row; a centred window reads the future.
- Target encoding, frequency encoding and scaling are fitted on train; fitting them on all rows leaks test statistics ([scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html)).
- Oversampling (duplicating positives) happens inside train only, after the split.
- A random split on time series looks better and is wrong; report the time-split score.
