---
name: report-trace-ts
description: Bun + TypeScript, zero dependency - builds report.md and a single-file dashboard.html from results.json, i18n text and SVG charts, then checks that every number in both files traces to results.json and its producing command; a hand-edited number fails naming the line
keywords: report, dashboard, traceability, results.json, i18n, provenance, trace check, bun
---

# Template: Traced Report and Dashboard (Bun + TypeScript)

## Usage

Run after [svg-chart-ts.md](svg-chart-ts.md), in the same folder: `results.json` (example in [traceability.md](../traceability.md)), `charts/*.svg`, and `i18n/en.json` below. `build` writes `report.md` and `dashboard.html` and checks them; `check` re-checks them after any change and exits 1 naming `file:line`. Another language: add `i18n/<lang>.json` with the same keys and run with `REPORT_LANG=<lang>`. Report order: [report-structure.md](../report-structure.md); dashboard rules: [html-dashboard.md](../html-dashboard.md).

---

## `i18n/en.json`

```json
{
  "title": "Orders outlook for next month",
  "h_question": "Question",
  "question": "How many orders should we plan for next month?",
  "h_answer": "Answer",
  "answer": "Plan for {orders_next_month} orders; the {interval_level} interval runs from {orders_lo} to {orders_hi}.",
  "h_evidence": "Evidence",
  "evidence": "The forecast beat the seasonal-naive baseline in a rolling backtest: MASE {mase} over {origins} origins. North placed {top_region_orders} orders this month, the most of any region.",
  "h_uncertainty": "Uncertainty",
  "uncertainty": "The interval widens with each month ahead. If a stock-out costs more than surplus stock, plan for the upper bound, {orders_hi}.",
  "h_limits": "Limits",
  "limits": "Short history and no promotion calendar: a campaign next month would make this forecast too low.",
  "h_next": "Next action",
  "next": "Re-run the forecast when the month closes and compare it with this report.",
  "h_sources": "Sources",
  "chart_orders": "Monthly orders with the forecast interval",
  "chart_regions": "Orders by region this month"
}
```

## `report-trace.ts`

```ts
// report-trace.ts - run after svg-chart.ts, from the folder holding results.json, i18n/ and charts/:
//   bun run report-trace.ts build   writes report.md and dashboard.html, then checks them
//   bun run report-trace.ts check   re-checks both files: every number must trace to results.json and its command
import { existsSync, readFileSync, writeFileSync } from "node:fs";

type Figure = { label: string; value: number; decimals: number; unit: string; command: string };
type Results = { run: { runtime: string; date: string; source: string }; figures: Record<string, Figure> };
const R = JSON.parse(readFileSync("results.json", "utf8")) as Results;
const lang = process.env.REPORT_LANG ?? "en";
const T = JSON.parse(readFileSync(`i18n/${lang}.json`, "utf8")) as Record<string, string>;
const SECTIONS = ["question", "answer", "evidence", "uncertainty", "limits", "next"];
const CHARTS = [["chart_orders", "charts/orders.svg"], ["chart_regions", "charts/regions.svg"]];

const fig = (id: string): Figure => {
  const f = R.figures[id];
  if (!f) throw new Error(`text uses {${id}}, which results.json does not hold`);
  return f;
};
/** A figure as displayed: fixed decimals, then its unit. The only way a number enters the text. */
const show = (id: string): string => `${fig(id).value.toFixed(fig(id).decimals)}${fig(id).unit}`;
/** Provenance line, format of science-compute-verify/references/provenance-format.md. */
const prov = (id: string): string => `${fig(id).label} = ${show(id)} — ${R.run.runtime} — ${fig(id).command} — ${R.run.source} — ${R.run.date}`;
const esc = (t: string): string => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const text = (key: string): string => {
  if (!(key in T)) throw new Error(`i18n/${lang}.json has no key "${key}"`);
  return T[key];
};
/** Text of `key` with each {id} rendered by `render`; `escape` applies to the text, not to the rendered figures. */
const fill = (key: string, render: (id: string) => string, escape = (t: string) => t): string =>
  escape(text(key)).replace(/\{(\w+)\}/g, (_, id: string) => render(id));
const mdFig = (id: string): string => `${show(id)}[^${id}]`;
const mdNote = (id: string): string => `[^${id}]: ${prov(id)}`;
const htmlFig = (id: string): string => `<span data-fig="${id}">${esc(show(id))}</span>`;
const htmlNote = (id: string): string => `<li id="${id}">${esc(prov(id))}</li>`;
const referenced = (): string[] => {
  const seen = new Set<string>();
  for (const s of SECTIONS) fill(s, (id) => (seen.add(id), id));
  return [...seen];
};

function buildMarkdown(): string {
  const out = [`# ${text("title")}`, ""];
  for (const s of SECTIONS) out.push(`## ${text(`h_${s}`)}`, "", fill(s, mdFig), "");
  for (const [alt, file] of CHARTS) out.push(`![${text(alt)}](${file})`, "");
  out.push(`## ${text("h_sources")}`, "", ...referenced().map(mdNote), "");
  return out.join("\n");
}

/** One self-contained file: inline CSS, inline SVG, no script, nothing fetched. */
function buildHtml(): string {
  return [
    "<!doctype html>",
    `<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">`,
    `<title>${esc(text("title"))}</title>`,
    "<style>body{font:15px/1.5 system-ui,sans-serif;max-width:720px;margin:2rem auto;padding:0 1rem;color:#1a1a1a}h2{font-size:1rem;margin:1.5rem 0 .25rem}svg{max-width:100%;height:auto}figure{margin:1.5rem 0}ol{font-size:.8rem;color:#555}</style>",
    `</head><body><h1>${esc(text("title"))}</h1>`,
    ...SECTIONS.map((s) => `<h2>${esc(text(`h_${s}`))}</h2>\n<p>${fill(s, htmlFig, esc)}</p>`),
    ...CHARTS.map(([alt, file]) => `<figure>\n${readFileSync(file, "utf8")}\n<figcaption>${esc(text(alt))}</figcaption></figure>`),
    `<h2>${esc(text("h_sources"))}</h2>\n<ol>\n${referenced().map(htmlNote).join("\n")}\n</ol>`,
    "</body></html>",
    "",
  ].join("\n");
}

/** Every digit left after removing the exact traced renderings is untraced: one problem per line, with its number. */
function check(): string[] {
  const problems: string[] = [];
  for (const [id, f] of Object.entries(R.figures)) {
    if (!Number.isFinite(f.value) || !f.command?.trim()) problems.push(`results.json: figure "${id}" lacks a value or its producing command`);
  }
  const ids = Object.keys(R.figures);
  const scan = (file: string, traced: string[], prepare: (t: string) => string): void => {
    if (!existsSync(file)) return void problems.push(`${file}: missing - run build first`);
    prepare(readFileSync(file, "utf8")).split("\n").forEach((line, i) => {
      let rest = line;
      for (const t of traced) rest = rest.split(t).join("");
      const n = /\d[\d.,]*/.exec(rest.replace(/<[^>]*>/g, ""));
      if (n) problems.push(`${file}:${i + 1}: "${n[0]}" is not traced to results.json -> ${line.trim().slice(0, 100)}`);
    });
  };
  scan("report.md", ids.flatMap((id) => [mdNote(id), mdFig(id)]), (t) => t);
  // Charts are checked by svg-chart.ts; CSS is not text. Both are blanked, line numbers kept.
  const blank = (t: string) => t.replace(/<(svg|style)\b[\s\S]*?<\/\1>/g, (m) => m.replace(/[^\n]/g, ""));
  scan("dashboard.html", ids.flatMap((id) => [htmlNote(id), htmlFig(id)]), blank);
  if (existsSync("dashboard.html") && /<script\b|<link\b|@import|\b(?:src|href)\s*=\s*["']?(?:https?:)?\/\//i.test(blank(readFileSync("dashboard.html", "utf8")))) {
    problems.push("dashboard.html: script or external resource found - the dashboard must be one self-contained file");
  }
  return problems;
}

try {
  const mode = process.argv[2];
  if (mode === "build") {
    writeFileSync("report.md", buildMarkdown());
    writeFileSync("dashboard.html", buildHtml());
    console.log(`built report.md and dashboard.html (${lang}), ${referenced().length} figures referenced`);
  } else if (mode !== "check") throw new Error("usage: bun run report-trace.ts build|check");
  const problems = check();
  for (const p of problems) console.error(`trace: FAIL ${p}`);
  if (problems.length > 0) process.exit(1);
  const commands = [...new Set(Object.values(R.figures).map((f) => f.command))].join(", ");
  console.log(`report-trace: OK - every number traces to results.json (${Object.keys(R.figures).length} figures; commands: ${commands})`);
} catch (e) {
  console.error(`report-trace: FAIL - ${(e as Error).message}`);
  process.exit(1);
}
```

---

## Output (Bun 1.4.5, executed 2026-12-17)

```text
$ bun run report-trace.ts build
built report.md and dashboard.html (en), 7 figures referenced
report-trace: OK - every number traces to results.json (7 figures; commands: bun run forecast.ts, bun run backtest.ts, bun run regions.ts)
```

`report.md` answer line and one source line as built:

```text
Plan for 1284[^orders_next_month] orders; the 80 %[^interval_level] interval runs from 1190[^orders_lo] to 1371[^orders_hi].
[^orders_next_month]: Forecast orders next month = 1284 — bun@1.4.5 — bun run forecast.ts — data/orders.csv — 2026-12-17
```

Negative controls, each run on a fresh build (exit code 1 every time):

```text
# 1284 changed by hand to 1294 in report.md
trace: FAIL report.md:9: "1294" is not traced to results.json -> Plan for 1294[^orders_next_month] orders; the 80 %[^interval_level] interval runs from 1190[^orders_
# 0.62 changed to 0.52 in dashboard.html, and a CDN <script src> added before </body>
trace: FAIL dashboard.html:11: "0.52" is not traced to results.json -> <p>The forecast beat the seasonal-naive baseline in a rolling backtest: MASE <span data-fig="mase">0
trace: FAIL dashboard.html: script or external resource found - the dashboard must be one self-contained file
```

`dashboard.html` (49 lines, both charts inline) also feeds Python's `html.parser` (`python3 -I`) without error. Edit the analysis, never the outputs: re-run the producing command, then `build`.
