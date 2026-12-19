---
name: svg-chart-ts
description: Bun + TypeScript, zero dependency - a line chart with an uncertainty band and a bar chart drawn as SVG from results.json, each parsed as XML, read back to its data within 1 px, bars checked against y(0), with a non-zero-baseline negative control
keywords: svg, line chart, uncertainty band, bar chart, zero baseline, read-back check, xml, bun
---

# Template: SVG Charts with Read-Back Checks (Bun + TypeScript)

## Usage

Save the `results.json` example of [traceability.md](../traceability.md) next to the script, then `bun run svg-chart.ts`. It draws `charts/orders.svg` (line with its forecast band) and `charts/regions.svg` (bars), checks both, and writes them only if every check passes. `bun run svg-chart.ts --control` draws the bars on an axis starting at 200 and must exit 1: that is the proof the honest-chart check can fail. Rules behind each check: [honest-charts.md](../honest-charts.md).

---

## `svg-chart.ts`

```ts
// svg-chart.ts - run: bun run svg-chart.ts [results.json]     writes charts/orders.svg and charts/regions.svg
//                     bun run svg-chart.ts --control           negative control: bars on a non-zero baseline, must exit 1
// Zero-dependency SVG: a line with an uncertainty band and a bar chart, each read back and checked after drawing.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

type LineSeries = { title: string; unit: string; x: string[]; y: number[]; lo: number[]; hi: number[] };
type BarSeries = { title: string; unit: string; labels: string[]; values: number[] };
/** Linear scale from a data domain [d0, d1] to a pixel range [r0, r1]. */
export type Scale = { d0: number; d1: number; r0: number; r1: number };
export type Chart = { svg: string; y: Scale };

const W = 640, H = 320, L = 64, R = 16, T = 48, B = 40; // size and margins in px
export const at = (s: Scale, v: number): number => s.r0 + ((v - s.d0) * (s.r1 - s.r0)) / (s.d1 - s.d0);
export const inv = (s: Scale, p: number): number => s.d0 + ((p - s.r0) * (s.d1 - s.d0)) / (s.r1 - s.r0);
const pxPerUnit = (s: Scale): number => Math.abs((s.r1 - s.r0) / (s.d1 - s.d0));
const px = (v: number): number => Math.round(v * 100) / 100; // 0.005 px rounding, far below the 1 px tolerance
const esc = (t: string): string => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const xAt = (i: number, n: number): number => L + ((W - L - R) * (i + 0.5)) / n;

/** Round tick step (1, 2 or 5 x 10^k) giving at most 6 intervals. */
function tickStep(span: number): number {
  const p = 10 ** Math.floor(Math.log10(span / 5));
  return [1, 2, 5, 10].map((m) => m * p).find((s) => span / s <= 6) ?? 10 * p;
}

/** Svg root, title, unit, horizontal grid with y labels, x labels. The caller closes the root. */
function frame(title: string, unit: string, y: Scale, xLabels: string[]): string {
  const s = tickStep(y.d1 - y.d0), grid: string[] = [], text: string[] = [];
  for (let k = Math.ceil(y.d0 / s); k * s <= y.d1; k++) {
    const v = Number((k * s).toPrecision(12)), p = px(at(y, v));
    grid.push(`<line x1="${L}" x2="${W - R}" y1="${p}" y2="${p}"/>`);
    text.push(`<text x="${L - 6}" y="${p + 4}" text-anchor="end">${v}</text>`);
  }
  xLabels.forEach((t, i) => text.push(`<text x="${px(xAt(i, xLabels.length))}" y="${H - B + 18}" text-anchor="middle">${esc(t)}</text>`));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}" font-family="system-ui, sans-serif" font-size="11">
<title>${esc(title)}</title>
<text x="${L}" y="20" font-size="13" font-weight="600">${esc(title)}</text>
<text x="${L}" y="38" fill="#555">${esc(unit)}</text>
<g stroke="#e5e5e5">${grid.join("")}</g>
<g fill="#555">${text.join("")}</g>`;
}

/** Line with a shaded band (lo..hi). The y axis may start above zero: a line encodes position, not length. */
export function lineChart(d: LineSeries): Chart {
  const lo = Math.min(...d.lo), hi = Math.max(...d.hi), pad = (hi - lo) * 0.08;
  const y: Scale = { d0: lo - pad, d1: hi + pad, r0: H - B, r1: T };
  const pt = (v: number, i: number) => `${px(xAt(i, d.y.length))},${px(at(y, v))}`;
  const band = [...d.hi.map(pt), ...d.lo.map(pt).reverse()].join(" ");
  const svg = `${frame(d.title, d.unit, y, d.x)}
<polygon class="band" points="${band}" fill="#2563eb" fill-opacity="0.18"/>
<polyline class="line" points="${d.y.map(pt).join(" ")}" fill="none" stroke="#1d4ed8" stroke-width="2"/>
</svg>`;
  return { svg, y };
}

/** Bars drawn from the bottom of the axis. Honest only when that bottom is zero (`axisMin` = 0). */
export function barChart(d: BarSeries, axisMin = 0): Chart {
  const y: Scale = { d0: axisMin, d1: Math.max(...d.values) * 1.1, r0: H - B, r1: T };
  const n = d.values.length, w = ((W - L - R) / n) * 0.6;
  const bars = d.values.map((v, i) => {
    const top = px(at(y, v));
    return `<rect class="bar" x="${px(xAt(i, n) - w / 2)}" y="${top}" width="${px(w)}" height="${px(H - B - top)}" fill="#1d4ed8"><title>${esc(d.labels[i])}: ${v}</title></rect>`;
  });
  return { svg: `${frame(d.title, d.unit, y, d.labels)}\n<g>${bars.join("")}</g>\n</svg>`, y };
}

/** XML well-formedness: escaped ampersands, quoted attributes, balanced tags, one root. Throws on the first defect. */
export function assertWellFormed(xml: string): void {
  if (/&(?!(?:#\d+|#x[\da-fA-F]+|amp|lt|gt|quot|apos);)/.test(xml)) throw new Error("XML: unescaped &");
  const tag = /<(\/?)([A-Za-z][\w:.-]*)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>/y, open: string[] = [];
  let i = 0, roots = 0;
  while ((i = xml.indexOf("<", i)) !== -1) {
    tag.lastIndex = i;
    const m = tag.exec(xml);
    if (!m) throw new Error(`XML: malformed tag at offset ${i}`);
    if (m[1]) { if (open.pop() !== m[2]) throw new Error(`XML: </${m[2]}> closes the wrong element`); }
    else { if (open.length === 0) roots++; if (!m[4]) open.push(m[2]); }
    i = tag.lastIndex;
  }
  if (open.length > 0 || roots !== 1) throw new Error(`XML: ${open.length} unclosed element(s), ${roots} root(s)`);
}

const points = (svg: string, cls: string): number[][] => {
  const m = new RegExp(`class="${cls}" points="([^"]+)"`).exec(svg);
  if (!m) throw new Error(`no ${cls} in the svg`);
  return m[1].split(" ").map((p) => p.split(",").map(Number));
};

/** Reads every point back from the drawing, inverts the scale, returns the worst error in px (must be <= 1). */
export function checkLine(c: Chart, d: LineSeries): number {
  const line = points(c.svg, "line"), band = points(c.svg, "band"), n = d.y.length;
  if (line.length !== n || band.length !== 2 * n) throw new Error("point count differs from the data");
  let worst = 0;
  line.forEach(([, py], i) => {
    worst = Math.max(worst, Math.abs(inv(c.y, py) - d.y[i]) * pxPerUnit(c.y));
    const [hiPy, loPy] = [band[i][1], band[2 * n - 1 - i][1]];
    if (!(hiPy <= py && py <= loPy)) throw new Error(`point ${d.x[i]} lies outside its band`);
  });
  if (worst > 1) throw new Error(`line: a point is ${worst.toFixed(2)} px from its value`);
  return worst;
}

/** Honest-chart check: every bar starts at y(0) within 0.5 px, and its top reads back to its value within 1 px. */
export function checkBars(c: Chart, d: BarSeries): number {
  const rects = [...c.svg.matchAll(/<rect class="bar" x="[^"]+" y="([^"]+)" width="[^"]+" height="([^"]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  if (rects.length !== d.values.length) throw new Error("bar count differs from the data");
  const zero = at(c.y, 0);
  let worst = 0;
  rects.forEach(([top, h], i) => {
    if (Math.abs(top + h - zero) > 0.5) throw new Error(`honest-chart: bar "${d.labels[i]}" starts at ${px(top + h)} px but y(0) = ${px(zero)} px`);
    worst = Math.max(worst, Math.abs(inv(c.y, top) - d.values[i]) * pxPerUnit(c.y));
  });
  if (worst > 1) throw new Error(`bars: a bar top is ${worst.toFixed(2)} px from its value`);
  return worst;
}

try {
  const control = process.argv.includes("--control");
  const file = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "results.json";
  const { orders, regions } = JSON.parse(readFileSync(file, "utf8")).series as { orders: LineSeries; regions: BarSeries };
  const line = lineChart(orders), bars = barChart(regions, control ? 200 : 0);
  assertWellFormed(line.svg);
  console.log(`orders.svg: well-formed, ${orders.y.length} points read back, worst error ${checkLine(line, orders).toFixed(4)} px`);
  assertWellFormed(bars.svg);
  console.log(`regions.svg: well-formed, ${regions.values.length} bars from y(0), worst error ${checkBars(bars, regions).toFixed(4)} px`);
  mkdirSync("charts", { recursive: true });
  writeFileSync("charts/orders.svg", line.svg);
  writeFileSync("charts/regions.svg", bars.svg);
  console.log("svg-chart: OK");
} catch (e) {
  console.error(`svg-chart: FAIL - ${(e as Error).message}`);
  process.exit(1);
}
```

---

## Output (Bun 1.4.5, executed 2026-12-17)

```text
$ bun run svg-chart.ts
orders.svg: well-formed, 10 points read back, worst error 0.0047 px
regions.svg: well-formed, 4 bars from y(0), worst error 0.0044 px
svg-chart: OK
$ python3 -I -c "import sys,xml.etree.ElementTree as E;[E.parse(f) for f in sys.argv[1:]];print('python3 xml.etree: parsed', len(sys.argv)-1, 'files')" charts/orders.svg charts/regions.svg
python3 xml.etree: parsed 2 files
$ bun run svg-chart.ts --control        # exit code 1, as intended
orders.svg: well-formed, 10 points read back, worst error 0.0047 px
svg-chart: FAIL - honest-chart: bar "North" starts at 280 px but y(0) = 463.25 px
```

The well-formedness check was itself given four broken inputs and rejected each: an unclosed `<g>`, an unquoted attribute, a bare `&` in "R&D", two roots. A new chart type keeps the same three steps: draw, read every mark back, keep one broken input the check must reject.
