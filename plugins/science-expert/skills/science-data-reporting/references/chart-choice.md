---
name: chart-choice
description: Choosing a chart from the question it answers - change over time, comparison, ranking, distribution, relationship, part of a whole, uncertainty - and when a table beats a chart
when-to-use: Before drawing any chart for a report or dashboard
keywords: chart choice, line chart, bar chart, dot plot, histogram, box plot, scatter, table, small multiples
priority: high
related: honest-charts.md, svg-charts.md, report-structure.md
---

# Chart Choice

**Load when:** a figure in the report needs a picture, or a chart was asked for by type ("make a pie chart") and the question behind it is not yet clear.

Verified: 2026-12-17 | Sources: ordering of perceptual tasks from Cleveland and McGill, "Graphical Perception", JASA 79(387), 1984, https://doi.org/10.1080/01621459.1984.10478080; the line-with-band and bar charts are produced and checked by [svg-chart-ts.md](templates/svg-chart-ts.md), executed 2026-12-17.

---

## Start from the question

Ask what the reader must see in one glance, then pick the encoding that makes that comparison easiest. Cleveland and McGill measured how accurately people decode each encoding: position on a common scale first, then length, then angle and area, with shading last. Choose the most accurate encoding that fits.

| Question | Chart | Avoid |
|----------|-------|-------|
| How did it change over time? | line (time on x), points if few | bars for long series, smoothing that hides the data |
| What happens next, and how sure? | line with the forecast interval as a band | a single forecast line without band |
| Which category is larger? | bar from zero, sorted unless order means something | pie with many slices, 3D bars |
| Ranking of many items | horizontal bar or dot plot, sorted | vertical bars with rotated labels |
| How are values spread? | histogram, box plot, strip plot for small n | a mean bar alone |
| Do two measures move together? | scatter, with the fitted line and its band if a model is claimed | two lines on dual axes |
| Share of a whole | stacked bar or 100 % bar; pie only for 2-3 parts | donuts with ten slices |
| Same measure across groups | small multiples on one shared scale | separate charts with free scales |
| Exact values matter | a table | any chart |

## When a table wins

If the reader will look up or quote exact values, or there are fewer than about five numbers, a table is clearer than a chart. A report can carry both: the chart for the pattern, the table (traced figures) for the values.

## Uncertainty on the chart

- Forecasts and estimates show their interval: a band for a line, an error bar or interval line for a point.
- Label the level in the title or legend ("80 % interval").
- History has no forecast band; in the template the band collapses to the line for past points (lo = hi = y), so the reader sees where the uncertainty starts.

## Order and labels

- Sort categories by value unless they have a natural order (months, age bands, steps of a funnel).
- Title states the measure and the scope ("Orders by region this month"); the y unit is written on the chart.
- Direct labels beat legends when there are few series.
- One accent colour for the series that carries the answer; the rest neutral.

## What the templates cover

| Chart | Where |
|-------|-------|
| line with band, bars from zero | [svg-chart-ts.md](templates/svg-chart-ts.md), zero dependency |
| any Vega-Lite mark (histogram, box plot, scatter, facets) | [svg-charts.md](svg-charts.md), optional `vega` + `vega-lite` route |

A chart type not in the templates is built the same way: draw, then read every mark back against the data ([honest-charts.md](honest-charts.md)).
