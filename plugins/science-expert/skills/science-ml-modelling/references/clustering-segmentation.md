---
name: clustering-segmentation
description: Customer segmentation and clustering - RFM features, scaling, k-means++ with restarts, choosing k, stability across seeds, adjusted Rand index against planted segments, the structureless negative control, and naming segments without overclaiming
when-to-use: Grouping customers, products or sessions; RFM analysis; checking whether segments are real
keywords: k-means++, RFM, segmentation, silhouette, stability, adjusted Rand index, restarts, inertia
priority: medium
related: metrics.md, templates/segment-kmeans-ts.md
---

# Clustering and Segmentation

**Load when:** someone wants segments, personas, or "groups of similar customers".

Verified: 2026-12-17 | Sources: https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html (default `init='k-means++'`, "greedy" variant with several trials per step; `n_init='auto'` runs 1 initialisation for k-means++ and 10 for random init since 1.4); https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_rand_score.html; research probe 2026-12-17: hand k-means with one random initialisation on UCI Iris stopped at cluster sizes 24/30/96 against the true 50/50/50; numbers below measured by [segment-kmeans-ts.md](templates/segment-kmeans-ts.md).

---

## Segments are a claim too

k-means always returns k groups, even on noise. Measured: on uniform data, the template's search picks k = 6 with a silhouette of 0.302; on three planted segments it picks k = 3 with 0.765. Only a threshold stated before the run and a structureless control tell the two apart.

## Features: RFM and scaling

- Recency (days since last purchase, at a fixed reference date), frequency (orders in the window), monetary (average or total basket). Skewed money values: log-transform first.
- Standardise every feature (z-score), or distances are dominated by the feature with the largest unit (days or currency).
- If segments feed a predictive model later, fit the scaling on that model's training split.

## Algorithm

1. **k-means++ seeding**: the first centre at random, each next one drawn with probability proportional to its squared distance to the nearest chosen centre.
2. **Lloyd iterations** until labels stop changing (cap at 100).
3. **Restarts**: run 10 times with different seeds, keep the lowest inertia. A single run can stop in a poor local minimum (the Iris probe above).

## Choosing k and proving the segments

| Check | Rule (the template's) | Measured |
|-------|-----------------------|----------|
| k by silhouette over 2..6 | highest mean silhouette | k = 3, 0.765 |
| Planted segments recovered | ARI against planted labels >= 0.9 | 1.0000 |
| Stable across seeds | min ARI between the reference and 10 seeds >= 0.95 | 1.0000 |
| Structureless control | best silhouette on uniform data below 0.5 | 0.302 |

On real data there are no planted labels: keep the stability check and the structureless control (uniform data in the same bounding box, or each column shuffled independently), and add a business check (segments differ on an outcome they were not built from, such as next-quarter revenue, on a later period).

## Naming segments

Describe each segment by its centre in original units and its size ("about 150 customers: last purchase 10 days ago, 24 orders a year, average basket 80"). Names ("loyal") are labels for those numbers, not findings. Report segments below 2-3% of customers as unstable unless the stability check says otherwise.

## Alternatives

- Non-spherical or unequal-density groups: k-means splits them badly; try a Gaussian mixture or DBSCAN through the uv tier ([uv-tier.md](uv-tier.md)) and compare with the same checks.
- RFM quantile cells (scores 1-5 per dimension) are a rule-based baseline that business teams already understand; a clustering must beat it on the business check to replace it.
