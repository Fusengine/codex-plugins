---
name: science-ml-modelling
description: Use when a simple model must be trained on the user's own tabular data and judged honestly - churn or propensity classification, logistic regression, naive Bayes, decision stumps and shallow trees, k-nearest neighbours, k-means++ customer segmentation and RFM, item-item co-occurrence recommendations - with the honest-evaluation protocol (question and cost first, group and time splits, sealed test set, baseline first, fit on train only, test scored once, PR-AUC or hit rate with an interval, calibration and cost-based thresholds, executed negative controls) and a model card, proven with Bun + TypeScript or the Python standard library, scikit-learn only as an optional uv tier. Not for deep learning, LLM fine-tuning or GPU training (out of scope), forecasting sales or load (science-statistics-forecasting), anomaly detection on logs (science-anomaly-detection), or ad tests and attribution (marketing-measurement).
---

<objective>
Turns the user's own table into a small model whose quality is measured, not asserted: churn and
propensity classifiers, segments and recommendations, each delivered with a baseline, an interval,
executed negative controls and a model card. The honest-evaluation protocol written here is the one
the data-scientist agent and the anomaly-detection skill load. Out of scope, said plainly: deep
learning, LLM fine-tuning and GPU training; forecasting is loaded from science-statistics-forecasting.
</objective>

# Machine-Learning Modelling

## Agent Workflow (mandatory)

Before any modelling, launch in parallel (single message, one `spawn_agent` call each; helpers only):

1. **explore-codebase** - find the data files, existing features, seeds and conventions
2. **research-expert** - re-check library versions and metric definitions at official sources

Then confirm each library call with `mcp__context7__query-docs` (an MCP call, not a sub-agent). Detect the runtime (`command -v bun python3 uv`) per [runtime-detection.md](../science-compute-verify/references/runtime-detection.md) and write every figure as a provenance line ([provenance-format.md](../science-compute-verify/references/provenance-format.md)). After writing files in a repo, run **sniper**.

---

## Overview

| Question | Method | Reference |
|----------|--------|-----------|
| Is this model's score real? | the six-step protocol | [protocol.md](references/protocol.md) |
| How do I split dated, per-user data? | group + time split, sealed hash | [splits.md](references/splits.md) |
| What must the model beat? | majority, popularity, naive | [baselines.md](references/baselines.md) |
| Which number judges it? | PR-AUC, precision@k, hit-rate@k, ARI | [metrics.md](references/metrics.md) |
| Probabilities and the action threshold | reliability, Platt, cost ratio | [calibration-thresholds.md](references/calibration-thresholds.md) |
| Who will churn? | logistic regression | [linear-models.md](references/linear-models.md) |
| Explainable rule, similar cases, quick prior | stumps, k-NN, naive Bayes | [trees-knn-bayes.md](references/trees-knn-bayes.md) |
| Which customer groups exist? | RFM + k-means++ | [clustering-segmentation.md](references/clustering-segmentation.md) |
| What should we suggest next? | item-item co-occurrence | [recommendation.md](references/recommendation.md) |
| How do I hand the result over? | model card | [model-card.md](references/model-card.md) |
| Needs scikit-learn | only if `uv` exists | [uv-tier.md](references/uv-tier.md) |

---

## Critical Rules

1. **The protocol is the delivery.** Question and cost, split before looking, sealed test hash, baseline, fit on train, tune on validation, test once, interval, negative controls: a model without them is not delivered ([protocol.md](references/protocol.md)).
2. **Group and time decide the split.** Rows of one user never sit on both sides; dated rows train on the past only. The overlap and time-order checks run in code.
3. **Beat the baseline with an interval**, or report "not worth deploying".
4. **Rare positives: PR-AUC, precision@k, alerts per day**, never accuracy alone.
5. **Negative controls are executed and shown failing**: permuted labels at exact chance, a leakage canary caught, a wrong split caught.
6. **Hand implementations, proven** (known answers, differential with the stdlib port); stale npm ML packages only behind a differential test.
7. **Bootstrap and forecasting methods are loaded, not redefined**: [resampling.md](../science-statistics-forecasting/references/resampling.md) owns the bootstrap method, [forecast-evaluation.md](../science-statistics-forecasting/references/forecast-evaluation.md) the backtest. `bootstrapCi` in eval-core is the only local copy: the same percentile rule as `bootstrapMeanCi`, applied to a paired (label, score) metric, so the templates run on their own.
8. **Bun first, python3 stdlib second, uv last and optional**; never install uv; a scikit-learn-only figure without uv is `not verified - needs uv for scikit-learn`.
9. **Fictional, seeded data in every example**; the user's data stays local and appears in reports only as aggregates or pseudonymised identifiers.

---

## Architecture

```
scratch/model/eval-core.ts            # shared: mulberry32, average precision, chance AP, bootstrap, fail
scratch/model/<task>.ts               # Bun script: data or loader + split + checks + model + printed result
scratch/model/eval_core.py, <task>.py # python3 stdlib port for the differential (3.9-safe, python3 -I)
scratch/model/<task>.out.json         # numbers the port compares against
```

Each script prints seed, sizes, sealed hash, baseline and interval, and exits non-zero when a check fails.

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (route A, executed here)"
python: "3.9.6 stdlib: math, hashlib, json, typing (route B, executed here)"
scikit-learn: "1.10.0 (2026-12-09; optional uv tier, needs Python >=3.12, not executed here)"
numpy: "2.5.5 (2026-11-15; optional uv tier, needs Python >=3.12, not executed here)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Protocol** | [protocol.md](references/protocol.md) | before training or reporting anything |
| **Splits** | [splits.md](references/splits.md) | dates, groups, rare classes |
| **Baselines** | [baselines.md](references/baselines.md) | what the model must beat |
| **Metrics** | [metrics.md](references/metrics.md) | choosing and implementing the score |
| **Calibration** | [calibration-thresholds.md](references/calibration-thresholds.md) | probabilities that drive actions |
| **Linear models** | [linear-models.md](references/linear-models.md) | logistic regression, churn |
| **Trees, k-NN, Bayes** | [trees-knn-bayes.md](references/trees-knn-bayes.md) | rules, similarity, quick priors |
| **Segmentation** | [clustering-segmentation.md](references/clustering-segmentation.md) | RFM, k-means++, stability |
| **Recommendation** | [recommendation.md](references/recommendation.md) | co-occurrence, hold-out |
| **Model card** | [model-card.md](references/model-card.md) | handing over a result |
| **uv tier** | [uv-tier.md](references/uv-tier.md) | scikit-learn cross-checks, not executed here |

### Templates

| Template | When to Use |
|----------|-------------|
| [eval-core-ts.md](references/templates/eval-core-ts.md) | Shared helpers imported by the three Bun templates |
| [classify-honest-ts.md](references/templates/classify-honest-ts.md) | Churn classifier under the full protocol, three negative controls (Bun) |
| [segment-kmeans-ts.md](references/templates/segment-kmeans-ts.md) | RFM segmentation, k by silhouette, ARI, stability, noise control (Bun) |
| [recommend-cooccurrence-ts.md](references/templates/recommend-cooccurrence-ts.md) | Item-item recommendations against popularity on a time hold-out (Bun) |
| [eval_core-py.md](references/templates/eval_core-py.md) | Same helpers, same draws, python3 stdlib |
| [classify_honest-py.md](references/templates/classify_honest-py.md) | Port of the classifier, differential with Bun to 1e-9 (python3 stdlib) |

---

## Quick Reference

```bash
command -v bun python3 uv                       # route detection, never install what is missing
bun run classify-honest.ts                      # exit 0; --canary and --row-split must exit 1
python3 -I classify_honest.py                   # differential with the Bun output, exit 1 on any gap > 1e-9
bun run segment-kmeans.ts && bun run recommend-cooccurrence.ts
```

---

## Best Practices

### DO
- Write the cost of a false alarm and of a miss before choosing the metric
- Print and re-check the sealed test hash; score test once
- Put the baseline in the same table as the model, with intervals
- Show every negative control failing as intended
- Hand over a model card with provenance lines

### DON'T
- Split rows at random when rows belong to users or to dates
- Fit scaling, encodings or thresholds on all rows
- Tune on the test set, or re-score it after a change
- Report accuracy alone on rare positives, or a score without an interval
- Present segments without a stability check and a structureless control
- Offer deep learning or GPU training from this skill

---

## Related skills

- science-statistics-forecasting
- science-compute-verify
- science-differential-testing
- science-numerics
- science-anomaly-detection
- science-data-preparation
- $marketing-expert:marketing-measurement
- $typescript-expert:ts-runtime-bun
