---
name: svg-charts
description: Producing charts as SVG from Bun - zero-dependency hand SVG (scale, frame, marks, escaping, XML check) as the default, and an optional Vega-Lite spec rendered headless to SVG with vega and vega-lite
when-to-use: Generating a chart file for a report or dashboard without a browser
keywords: svg, bun, scale, vega, vega-lite, headless, renderer none, toSVG, xml
priority: high
related: honest-charts.md, html-dashboard.md, templates/svg-chart-ts.md
---

# SVG Charts

**Load when:** a chart must be produced as a file, with no browser and no native dependency.

Verified: 2026-12-17 | Sources: hand route from [svg-chart-ts.md](templates/svg-chart-ts.md), executed with Bun 1.4.5; optional route executed with vega 6.4.3 and vega-lite 6.5.0 (https://www.npmjs.com/package/vega, https://www.npmjs.com/package/vega-lite), View API https://vega.github.io/vega/docs/api/view/, schema https://vega.github.io/schema/vega-lite/v6.json (HTTP 200).

---

## Why SVG

SVG is text: it diffs in git, embeds inline in HTML and Markdown viewers, scales without blur, and can be parsed and checked like any other output. PNG needs a rasterizer (`canvas`, a native module, or a browser) and cannot be read back cheaply. SVG is the default; convert to PNG only where a target refuses SVG, outside this skill.

## Route 1 - hand SVG (default, zero dependency)

Enough for lines, bands, bars and dot plots. The parts:

| Part | Rule |
|------|------|
| scale | linear map domain [d0, d1] -> pixel range [r0, r1]; y range inverted (r0 = bottom); keep the inverse next to it for the checks |
| frame | `xmlns`, `viewBox`, `role="img"`, `aria-label`, `<title>`, chart title, unit, grid with round ticks (1, 2, 5 x 10^k) |
| marks | `polyline` for the line, `polygon` for the band (upper bound forward, lower bound reversed), `rect` per bar from the axis bottom |
| text | every label escaped (`&`, `<`, `>`, `"`, `'`) - a category named "R&D" otherwise breaks the XML |
| precision | coordinates rounded to 0.01 px: small files, read-back error under 0.005 px |
| checks | XML well-formedness, read-back of every mark within 1 px, bars from y(0) ([honest-charts.md](honest-charts.md)) |

The template also parses its output with Python's `xml.etree.ElementTree` (`python3 -I`), a second, independent parser.

## Route 2 - Vega-Lite spec (optional)

Use it for chart types the hand route does not cover (histograms, box plots, scatter with regression, facets), or when the spec itself must be handed over: a Vega-Lite JSON spec is a reviewable artefact that other tools render. It renders to SVG in Bun headless: `renderer: "none"` needs no canvas and no DOM.

```ts
// vega-bars.ts - run: bun add vega@6.4.3 vega-lite@6.5.0 && bun run vega-bars.ts
// Optional route: a Vega-Lite spec compiled and rendered to SVG headless (renderer "none", no canvas, no browser).
import { writeFileSync } from "node:fs";
import * as vega from "vega";
import { compile, type TopLevelSpec } from "vega-lite";

const regions = [
  { region: "North", orders: 412 }, { region: "East", orders: 351 },
  { region: "South", orders: 297 }, { region: "West", orders: 170 },
];
const spec: TopLevelSpec = {
  $schema: "https://vega.github.io/schema/vega-lite/v6.json",
  title: "Orders by region this month",
  data: { values: regions },
  mark: "bar",
  encoding: {
    x: { field: "region", type: "nominal", sort: null, title: null },
    y: { field: "orders", type: "quantitative", scale: { zero: true } }, // explicit: bars start at zero
  },
};
const view = new vega.View(vega.parse(compile(spec).spec), { renderer: "none" });
const svg = await view.toSVG();
writeFileSync("regions-vega.svg", svg);
writeFileSync("regions.vl.json", JSON.stringify(spec, null, 2)); // the spec is the reviewable artefact
console.log(`regions-vega.svg: ${svg.length} chars, starts with ${svg.slice(0, 4)}`);
```

Output (Bun 1.4.5, vega 6.4.3, vega-lite 6.5.0, executed 2026-12-17); the file also parses with `python3 -I` `xml.etree.ElementTree`:

```text
regions-vega.svg: 8107 chars, starts with <svg
```

Limits of this route:

- Do not use `vega-cli`: it depends on the native `canvas` package for PNG output.
- The read-back check of route 1 does not apply as is: Vega draws each bar as a `<path d="M...h...v...">` inside a `mark-rect` group, labelled `aria-label="region: North; orders: 412"`. Check the spec instead (`scale.zero` true for bars, one y axis, shared `resolve.scale` for facets) and compare those `aria-label` values with the data.
- Pin both versions in `package.json`; examples here never fetch the libraries from a CDN.

## Where SVG goes

- `charts/<name>.svg` next to `report.md`, linked as an image.
- Inline in `dashboard.html` ([html-dashboard.md](html-dashboard.md)): copied as text, so the file stays self-contained.
