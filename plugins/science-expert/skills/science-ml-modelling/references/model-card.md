---
name: model-card
description: The one-page model card that accompanies every delivered model, segmentation or recommender - question and cost, data, split and seal, baseline, metric with interval, negative controls, limits, monitoring, provenance lines
when-to-use: Delivering any model result, handing a model to another team or agent, or reviewing whether a model may be used
keywords: model card, report, provenance, limits, monitoring, handoff
priority: high
related: protocol.md, metrics.md, calibration-thresholds.md
---

# Model Card

**Load when:** a model, segmentation, recommender or score leaves this skill.

Verified: 2026-12-17 | Sources: idea from Mitchell et al., "Model Cards for Model Reporting" (2019), https://arxiv.org/abs/1810.03993; the fields below are this skill's own, matched to [protocol.md](protocol.md); provenance lines per [provenance-format.md](../../science-compute-verify/references/provenance-format.md).

---

## Template (fill every line; "not measured" is an allowed answer, a blank is not)

```markdown
# Model card: <name>, <date>

## Question and cost
- Predicts: <unit, target, prediction time, horizon>
- Decision driven: <action>; cost of a false alarm <x>, of a miss <y>
- Not for: <uses this model must not serve>

## Data
- Source: <file or table>, sha256 <hash>, rows in <n>, kept <n>, dropped <n by reason>
- Period: <from - to>; positive rate <p>; groups (users/accounts) <n>
- Personal data: <none / pseudonymised with keyed hash / aggregated>

## Split
- Method: <time / group / group + time / stratified>, sizes train <n> / validation <n> / test <n>
- Checks: group overlap <0>, time order <ok>, sealed test sha256 <hash> (re-checked: <ok>)

## Model
- Type and settings: <for example logistic regression, L2 lambda chosen on validation from {...}>
- Features: <list>; fitted on train only: <scaling, encodings, imputation>

## Results (test set, scored once)
| Metric | Model | Baseline | 95% interval | n |
- Threshold: <value>, chosen by <cost ratio / budget> on validation; at that threshold precision <>, recall <>, alerts per <period> <>
- Calibration: Brier <model> against <constant>, reliability table <link>

## Negative controls
- Label permutation: <mean AP against exact chance>
- Leakage screen / canary: <result>
- Wrong split caught: <result>

## Limits and monitoring
- Known weak segments: <>; data it never saw: <>
- Re-check when: <drift signal, period>; retrain rule: <>

## Provenance
<one provenance line per number above>
```

## Rules

- Numbers come only from runs whose command is in the provenance section; a hand-typed number is a defect.
- The card states the baseline in the same row as the model; a model that did not beat it is still documented, with "not worth deploying" as the conclusion.
- Personal data never appears in the card: aggregates and pseudonymised identifiers only.
- An anomaly score or churn probability in the card is evidence for a decision, not the decision; a security verdict belongs to security review.
