---
name: honest-charts
description: Rules that keep a chart from misleading (bars from zero, uncertainty bands, shared scales, no dual axes, no 3D) and the executed checks that prove a drawing matches its data
when-to-use: Drawing or reviewing any chart in a report or dashboard
keywords: honest chart, zero baseline, truncated axis, dual axis, uncertainty band, shared scale, read-back check
priority: critical
related: chart-choice.md, svg-charts.md, templates/svg-chart-ts.md
---

# Honest Charts

**Load when:** drawing a chart, or reviewing one before it goes in a report.

Verified: 2026-12-17 | Sources: checks and outputs from [svg-chart-ts.md](templates/svg-chart-ts.md), executed 2026-12-17 with Bun 1.4.5 (read-back error 0.0047 px for the line, 0.0044 px for the bars; baseline control exits 1).

---

## Why honesty is checked, not trusted

A misleading chart rarely comes from bad intent: a library picks a "nice" axis that starts at 900, two series get their own scales, a band is dropped because it looked busy. The reader then sees a doubling where there is a 10 % change. Each rule below therefore has a check that runs on the drawn SVG, not on the code's intent.

## Rules

| Rule | Why | Check (in the template) |
|------|-----|-------------------------|
| **Bars start at zero** | a bar encodes a value by its length; a cut axis multiplies differences | each bar's bottom equals y(0) within 0.5 px, else exit 1 |
| **Every mark sits at its value** | rounding, a wrong domain or swapped series move marks silently | every point and bar top is read back through the inverse scale, worst error at most 1 px |
| **Uncertainty is drawn** | a lone forecast line implies certainty | the band exists and contains the line at every point |
| **Compared charts share a scale** | free scales make small and large groups look alike | small multiples get one domain computed over all panels |
| **One y axis per chart** | dual axes let any two series look correlated by choice of scale | none drawn; two measures = two charts or a scatter |
| **No 3D, no area for a length** | perspective and area distort the value read | the templates draw only position and length |
| **Axis and unit are labelled** | a number without a unit is not a figure | title and unit text are part of the frame |

## Lines may start above zero

A line encodes values by position, not length, so its y axis may start near the data (the template pads the domain by 8 % of its span). Say so when the change is small: the reader should not read slope as magnitude. If zero matters to the question (a share near zero, a count that could vanish), include it.

## The read-back check

The check parses the SVG text the reader will see, never the variables the code used:

1. Extract the coordinates of every mark (`points` of the line and band, `y` and `height` of each bar).
2. Invert the scale: value = d0 + (pixel - r0) x (d1 - d0) / (r1 - r0).
3. Compare with the data; express the error in pixels (error x pixels per unit). Fail above 1 px.
4. For bars, also compare the bar bottom with y(0) itself: a bar drawn from the bottom of a cut axis reads back correctly at its top but its length is wrong, which only the baseline test catches.

Coordinates are rounded to 0.01 px when written, so the read-back error of a correct chart is below 0.005 px; anything near 1 px is a bug, not rounding.

## Negative control

A check that never fails proves nothing. The template's `--control` flag draws the same bars on an axis starting at 200 and must exit 1:

```text
svg-chart: FAIL - honest-chart: bar "North" starts at 280 px but y(0) = 463.25 px
```

Keep one such control next to any new chart type: a deliberately broken input that the check must reject.

## Colour and accessibility

- One accent for the series carrying the answer; neutral grey for context.
- Do not encode meaning by colour alone: label series directly or use position.
- The SVG has `role="img"`, an `aria-label` and a `<title>`, so a screen reader announces the chart title.
