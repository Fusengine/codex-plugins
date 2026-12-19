---
name: traceability
description: The results.json format (figures with value, decimals, unit and producing command, plus chart series), how figures enter the text, and the trace check that fails on any untraced number
when-to-use: Before writing a report from results, and whenever a report number is questioned
keywords: traceability, results.json, provenance, figure, producing command, trace check, tamper
priority: critical
related: report-structure.md, templates/report-trace-ts.md, ../../science-compute-verify/references/provenance-format.md
---

# Traceability

**Load when:** a report is about to be written, or a number in one is disputed.

Verified: 2026-12-17 | Sources: [report-trace-ts.md](templates/report-trace-ts.md) and [svg-chart-ts.md](templates/svg-chart-ts.md), executed 2026-12-17 with Bun 1.4.5 on the `results.json` below; provenance line of [provenance-format.md](../../science-compute-verify/references/provenance-format.md); runtime order of [runtime-detection.md](../../science-compute-verify/references/runtime-detection.md).

---

## Why

A number retyped into a report is a number nobody can re-run. Traceability means each figure in the text is found in one results file, next to the command that produced it, so anyone can re-run that command and compare. The check is executed, not reviewed: a number edited by hand, a stale copy or a figure typed from memory fails the build with its file and line.

## `results.json`

Written by the analysis scripts (each one adds the figures it produces), read by the chart and report scripts. The example used by both templates (fictional shop, invented numbers):

```json
{
  "run": { "runtime": "bun@1.4.5", "date": "2026-12-17", "source": "data/orders.csv" },
  "figures": {
    "orders_next_month": { "label": "Forecast orders next month", "value": 1284, "decimals": 0, "unit": "", "command": "bun run forecast.ts" },
    "orders_lo": { "label": "Interval low", "value": 1190, "decimals": 0, "unit": "", "command": "bun run forecast.ts" },
    "orders_hi": { "label": "Interval high", "value": 1371, "decimals": 0, "unit": "", "command": "bun run forecast.ts" },
    "interval_level": { "label": "Interval level", "value": 80, "decimals": 0, "unit": " %", "command": "bun run forecast.ts" },
    "mase": { "label": "Backtest MASE", "value": 0.62, "decimals": 2, "unit": "", "command": "bun run backtest.ts" },
    "origins": { "label": "Backtest origins", "value": 6, "decimals": 0, "unit": "", "command": "bun run backtest.ts" },
    "top_region_orders": { "label": "North orders this month", "value": 412, "decimals": 0, "unit": "", "command": "bun run regions.ts" }
  },
  "series": {
    "orders": {
      "title": "Monthly orders, forecast with 80 % interval",
      "unit": "orders",
      "x": ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01", "2027-02", "2027-03"],
      "y": [980, 1010, 1065, 1040, 1120, 1175, 1230, 1284, 1310, 1342],
      "lo": [980, 1010, 1065, 1040, 1120, 1175, 1230, 1190, 1185, 1190],
      "hi": [980, 1010, 1065, 1040, 1120, 1175, 1230, 1371, 1430, 1490]
    },
    "regions": {
      "title": "Orders by region this month",
      "unit": "orders",
      "labels": ["North", "East", "South", "West"],
      "values": [412, 351, 297, 170]
    }
  }
}
```

| Field | Rule |
|-------|------|
| `figures.<id>.value` | a number, never a pre-formatted string |
| `decimals`, `unit` | decide the display once; every appearance uses it, so text and sources match exactly |
| `command` | the command that reproduces the value from the script folder; a figure without one fails the check |
| `label` | the provenance label; no digits needed |
| `run` | `runtime@version`, date and data source of the [provenance line](../../science-compute-verify/references/provenance-format.md); one run per file - figures from another runtime go in their own file |
| `series` | chart data; its numbers appear only inside charts, which [honest-charts.md](honest-charts.md) checks |

## How a figure enters the text

Sentences hold placeholders (`{orders_next_month}`), never digits. The build renders each one in exactly one form per output:

| Output | Inline form | Source line |
|--------|-------------|-------------|
| `report.md` | `1284[^orders_next_month]` (a Markdown footnote) | `[^orders_next_month]: Forecast orders next month = 1284 — bun@1.4.5 — bun run forecast.ts — data/orders.csv — 2026-12-17` |
| `dashboard.html` | `<span data-fig="orders_next_month">1284</span>` | `<li id="orders_next_month">` + the same provenance line |

## The trace check

For each line of each output: remove every exact traced form built from `results.json` (inline figures and source lines), drop HTML tags, blank the SVG and CSS blocks; any digit left is untraced and fails with `file:line`, the number and the line. This catches a hand-edited value (its inline form no longer matches), an edited source line, a number typed into the text, and a figure whose `results.json` entry changed after the build. It also fails a figure with no `command`, and a dashboard with a script or an external resource.

Negative control (executed): `1284` changed by hand to `1294` in `report.md`:

```text
trace: FAIL report.md:9: "1294" is not traced to results.json -> Plan for 1294[^orders_next_month] orders; the 80 %[^interval_level] interval runs from 1190[^orders_
```

## Limits

- Numbers spelled out in words are invisible to the check: write figures as digits through placeholders.
- The check proves the text matches `results.json`; it does not prove `results.json` is right. That proof is the producing command and its own checks (science-compute-verify, science-differential-testing).
- Chart numbers are checked by the chart's read-back check, not by the trace check.
