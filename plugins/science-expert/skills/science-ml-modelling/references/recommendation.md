---
name: recommendation
description: Simple recommendations from purchase or usage history - item-item co-occurrence with cosine normalisation, popularity baseline, time hold-out evaluation, hit-rate@k with a paired interval, cold start and the shuffled-basket control
when-to-use: Customers-who-bought-this-also-bought lists, next-item suggestions, cross-sell lists, judging an existing recommender
keywords: recommendation, co-occurrence, item-item, cosine, popularity baseline, hit rate, cold start, time hold-out
priority: medium
related: metrics.md, baselines.md, templates/recommend-cooccurrence-ts.md
---

# Recommendation

**Load when:** suggesting items to users from what they and others did.

Verified: 2026-12-17 | Sources: numbers measured by [recommend-cooccurrence-ts.md](templates/recommend-cooccurrence-ts.md), executed 2026-12-17; paired normal interval per [inference.md](../../science-statistics-forecasting/references/inference.md).

---

## Method

1. **Histories** from the training period only: the set of items each user bought.
2. **Co-occurrence**: for each pair of items, the number of users who bought both; normalise by `sqrt(count_i * count_j)` (cosine) so best sellers do not co-occur with everything.
3. **Score** an unseen item for a user as the sum of its normalised co-occurrence with the items in the user's history; recommend the top k, excluding items already bought; ties broken by popularity.

## Evaluation: time hold-out against popularity

- Train on periods 1..T-1; for each user, the held-out item is the first item bought in period T that was not bought before (re-buys are trivial to predict and inflate the score).
- Metric: hit-rate@k, the share of users whose held-out item is in their top k. Also report coverage (share of the catalogue ever recommended) when diversity matters.
- Baseline: the k most popular unseen items, computed on training data.
- Compare per user: the difference of hits (model minus baseline) has a mean and a normal 95% interval (n of about 500 users makes the normal approximation adequate).

Measured: 522 users, hit-rate@10 0.6743 against 0.4157 for popularity, difference 0.2586 [0.2041, 0.3131].

## Controls

- **Shuffled baskets**: shuffle item IDs across training purchases (popularity kept, co-purchase structure destroyed); the edge must vanish. Measured: difference 0.0214 [-0.0028, 0.0455]. An edge that survives shuffling means the hold-out leaks into training.
- **Time check**: the latest training period is before the test period, asserted in code.

## Report the gaps

- Users with no new item in the test period (78 of 600 here) and users with no history (cold start) are counted and named, not silently dropped. Cold-start users get the popularity list; say so.
- New items have no co-occurrence yet: they are never recommended until bought; if that matters, add a content-based fallback (same category).

## Beyond co-occurrence

Matrix factorisation (implicit ALS) and sequence models can beat co-occurrence on large catalogues. They need the uv tier or a dedicated library; they must beat this template's co-occurrence and popularity on the same hold-out, with a paired interval, before replacing them.
