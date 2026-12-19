---
name: science-data-reporting
description: Use when analysis results must become something a person reads and acts on - a written report (question, answer first, evidence, uncertainty, limits, next action), the right chart for the question, honest charts (bars from zero, uncertainty bands, shared scales, no dual axes), zero-dependency SVG charts generated with Bun, a static single-file HTML dashboard with no script, an optional Vega-Lite spec, and figure traceability (every number in the text found in a results JSON with the command that produced it). Not for application UI dashboards or design systems (design-expert), Grafana dashboards (devops-observability) or marketing weekly and monthly reports (marketing-measurement owns those; this skill may supply their charts).
---

<objective>
Turns computed results into a report the owner can trust and act on. The answer comes first,
every chart is chosen for the question and drawn honestly, and every number in the text is
traced to the results file and the command that produced it. Charts and dashboards are built
without dependencies and checked by executed code: the drawing is read back against the data,
and a number edited by hand makes the build fail. Not covered: app UI (design-expert), Grafana
(devops-observability), marketing report templates (marketing-measurement).
</objective>

# Data Reporting

## Agent Workflow (mandatory)

Before writing a report, launch in parallel (single message, one `spawn_agent` call each; helpers only):

1. **explore-codebase** - find the results files, the commands that produced them, existing report folders and languages
2. **research-expert** - re-check any library used for the optional route (Vega, Vega-Lite) at its official source

Figures come from executed scripts (science-compute-verify, provenance line); this skill never computes a figure in the text. App screens go to design-expert, Grafana panels to devops-observability, marketing weekly and monthly reports to marketing-measurement. After writing files in a repo, run **sniper**.

---

## Overview

| Need | Reference |
|------|-----------|
| What the report says, in which order | [report-structure.md](references/report-structure.md) |
| Which chart answers this question | [chart-choice.md](references/chart-choice.md) |
| Charts that do not mislead, and the checks that prove it | [honest-charts.md](references/honest-charts.md) |
| SVG by hand from Bun, or a Vega-Lite spec | [svg-charts.md](references/svg-charts.md) |
| One HTML file anyone can open offline | [html-dashboard.md](references/html-dashboard.md) |
| `results.json`, provenance, the trace check | [traceability.md](references/traceability.md) |

---

## Critical Rules

1. **Answer first.** The first section after the question is the answer with its number and interval; the evidence follows.
2. **No number without a trace.** Every number in the report and dashboard comes from `results.json`, which holds the command that produced it; the trace check fails the build otherwise. Numbers are written as digits, never spelled out, so the check sees them.
3. **Uncertainty is shown, not footnoted.** An estimate carries its interval in the text and a band on the chart; a forecast without an interval is not reported.
4. **Bars start at zero**, compared panels share a scale, no dual y axes, no 3D or area-for-length encodings. The honest-chart check fails a bar not drawn from y(0).
5. **The drawing is proven.** Each chart is parsed as XML and every mark is read back to its value within 1 px; a chart that fails is not written.
6. **The dashboard is one file**: inline CSS and SVG, no script, nothing fetched. It opens offline and cannot leak data.
7. **Visible text lives in `i18n/<lang>.json`** when the report ships in several languages; the same keys in every language file.
8. **Fictional data in every example**; a real dataset is never printed in a template or committed.
9. **Bun first, `python3 -I` stdlib as an independent parser, uv never required**; Vega and Vega-Lite are an optional npm route, never needed by the templates.

---

## Architecture

```
results.json             # figures (value, decimals, unit, command) + series; written by the analysis scripts
i18n/<lang>.json         # every sentence of the report, figures as {id} placeholders
svg-chart.ts             # results.json -> charts/*.svg, each read back and checked
report-trace.ts          # results.json + i18n + charts -> report.md + dashboard.html, then the trace check
charts/  report.md  dashboard.html   # outputs; rebuilt, never edited by hand
```

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (templates executed here, no dependency)"
python: "3.9.6 stdlib xml.etree.ElementTree, html.parser (independent parse of the outputs, executed here)"
vega: "6.4.3 (optional route, headless View with renderer none, executed here)"
vega-lite: "6.5.0 (optional route, compile to a Vega spec, executed here)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Report structure** | [report-structure.md](references/report-structure.md) | writing any report or summary of results |
| **Chart choice** | [chart-choice.md](references/chart-choice.md) | picking a chart for a question |
| **Honest charts** | [honest-charts.md](references/honest-charts.md) | axes, bands, scales; the checks |
| **SVG charts** | [svg-charts.md](references/svg-charts.md) | hand SVG from Bun; optional Vega-Lite |
| **HTML dashboard** | [html-dashboard.md](references/html-dashboard.md) | single-file static dashboard |
| **Traceability** | [traceability.md](references/traceability.md) | `results.json` format, provenance, trace check |

### Templates

| Template | When to Use |
|----------|-------------|
| [svg-chart-ts.md](references/templates/svg-chart-ts.md) | Line with band + bar chart, XML and read-back checks, baseline control (Bun) |
| [report-trace-ts.md](references/templates/report-trace-ts.md) | `report.md` + `dashboard.html` from `results.json`, trace check, tamper control (Bun) |

---

## Quick Reference

```bash
bun run svg-chart.ts                 # charts/*.svg, exits 1 if a mark misses its value or a bar leaves y(0)
bun run report-trace.ts build        # report.md + dashboard.html, then the trace check
bun run report-trace.ts check        # re-check after any change; exits 1 naming file:line
python3 -I -c "import sys,xml.etree.ElementTree as E;[E.parse(f) for f in sys.argv[1:]]" charts/*.svg
```

---

## Best Practices

### DO
- Write the question as the reader asked it, then the answer in one sentence with its number and interval
- Choose the chart from the question (change over time, comparison, distribution, relation, part of a whole)
- Keep the provenance lines of science-compute-verify as the report's sources section
- Rebuild the report from `results.json` after every re-run; diff the outputs

### DON'T
- Edit a number in `report.md` or `dashboard.html` by hand; change the analysis and rebuild
- Truncate a bar axis, put two y scales on one chart, or compare panels on different scales
- Load a chart library from a CDN in a dashboard
- Report a figure the trace check cannot find, or one from an unexecuted route

---

## Related skills

- science-compute-verify
- science-statistics-forecasting
- science-differential-testing
- $marketing-expert:marketing-measurement
- $devops-expert:devops-observability
- $design-expert:design-webapp
- $typescript-expert:ts-runtime-bun
