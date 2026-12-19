---
name: exploratory-profile
description: What an exploratory profile of a dataset contains - counts, distributions, cardinality, coverage, correlations with their caveats - and what the data cannot say; statistics primitives are loaded from science-statistics-forecasting
when-to-use: After cleaning, before any detector or model, and as the first section of a data-quality report
keywords: profile, EDA, distribution, cardinality, correlation, Anscombe, coverage, data quality report
related: missing-duplicates.md, time-and-timezones.md, dataset-provenance.md
---

# Exploratory profile

Verified: 2026-12-17 | Sources: Anscombe's quartet summary statistics https://en.wikipedia.org/wiki/Anscombe%27s_quartet (reproduced for sets I and IV with python3 3.9.6 in the research probe); Python 3.9 `statistics` module https://docs.python.org/3.9/library/statistics.html; templates of this skill executed 2026-12-17.

Intervals, tests, bootstrap and regression are owned by [science-statistics-forecasting](../../science-statistics-forecasting/SKILL.md); this page says what to compute, not how to re-derive it.

## The profile, column by column

| Column kind | Report |
|-------------|--------|
| every column | non-missing count, missing count and share, distinct count |
| numeric | min, quartiles, median, max, mean, sample sd, MAD, flagged outliers ([missing-duplicates.md](missing-duplicates.md)) |
| money | the same in integer cents, plus the total (exact) |
| category | counts per value, sorted; values seen fewer than a stated number of times grouped and counted |
| identifier | distinct count, duplicates, orphans ([joins.md](joins.md)) |
| instant | coverage and gaps ([time-and-timezones.md](time-and-timezones.md)) |

Plus, at table level: `rows_in`, `rows_kept`, dropped per reason, `file_sha256`. The templates' `quality_report_*.json` is this table for the synthetic orders.

## Distributions before summaries

Mean and sd describe a symmetric, single-peaked distribution; the templates' amounts have mean 153.55 and median 109.51 because two orders of 4,999.00 pull the mean. Report median and quantiles next to the mean, and a histogram or quantile table for any column that drives a decision (charts: `science-data-reporting`).

## Correlations, with caveats

- Python 3.9 has no `statistics.correlation` (3.10+): compute Pearson by hand or in Bun, and cross-check the two.
- Anscombe's four sets share mean, variance, correlation (0.816) and regression line (y = 3.00 + 0.500x) and look nothing alike: never report a correlation without the scatter or a residual check.
- A correlation over pooled groups can reverse inside each group (Simpson's paradox): break it down by the obvious grouping (channel, country, month) before quoting it.
- Correlation on a time-ordered pair of trending series is mostly the shared trend; difference the series first or say so.
- A table of all pairwise correlations is a multiple-comparison exercise: the largest of many is not evidence.

## What the data cannot say

Every profile ends with its limits, written as plainly as the findings:

- population: who is in the file and who is not (an export of active customers says nothing about those who left);
- time: the coverage window and its gaps;
- measurement: fields entered by hand, defaults that look like values (`0`, `1970-01-01`), units not stated;
- causality: the profile describes; it does not explain. A difference between groups is a question for a designed comparison, not a conclusion.

## Exploratory versus confirmatory

Patterns found while exploring are hypotheses. A claim that will drive a decision is tested on data not used to find it (a later period or a held-out sample), with the interval method of `science-statistics-forecasting`; label exploratory findings "exploratory, not confirmed" in the report.
