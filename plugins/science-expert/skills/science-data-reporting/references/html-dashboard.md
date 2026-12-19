---
name: html-dashboard
description: A static analytical dashboard as one HTML file - inline CSS and SVG, no script, nothing fetched - built from results.json and checked for traced numbers and external resources
when-to-use: Results must be shared as a page that opens anywhere, offline, without a server or a build
keywords: html dashboard, single file, static, inline svg, no script, offline, self-contained
priority: high
related: svg-charts.md, traceability.md, templates/report-trace-ts.md
---

# HTML Dashboard

**Load when:** a report must be viewable in a browser, sent as a file or attached to a ticket.

Verified: 2026-12-17 | Sources: built and checked by [report-trace-ts.md](templates/report-trace-ts.md), executed 2026-12-17 with Bun 1.4.5; output also fed to Python's `html.parser` (`python3 -I`) without error.

---

## Why one file with no script

- **It opens anywhere**: double-click, mail attachment, artifact store, offline laptop. No server, no CORS, no build.
- **It cannot leak**: nothing is fetched, so opening it sends no request carrying the data or the reader's address.
- **It cannot drift**: a CDN library that changes or disappears cannot break or alter the charts.
- **It can be checked**: every visible number is in the file, so the trace check reads it like the Markdown report.

An interactive application (filters, live data, login) is a different product: it belongs to design-expert and the app's framework expert, not here. A Grafana board over live metrics belongs to devops-observability.

## Layout

| Block | Content |
|-------|---------|
| `<head>` | `charset`, `viewport`, `<title>` from i18n, one `<style>` element |
| title | the question as the reader asked it |
| sections | the same parts as the report ([report-structure.md](report-structure.md)), same i18n keys |
| figures | each chart's SVG pasted inline, with a `<figcaption>` from i18n |
| sources | an ordered list, one provenance line per figure |

The Markdown report and the dashboard are built from the same `results.json` and the same i18n file by the same script, so they cannot disagree.

## Rules

1. **No `<script>`, no `<link>`, no `@import`, no `src` or `href` to another host.** The trace check fails the file otherwise. The SVG `xmlns` attribute is a namespace name, not a request, and is allowed.
2. **Numbers only inside `<span data-fig="id">`**, rendered from `results.json`; the check removes those exact spans and fails on any digit left in visible text.
3. **Text escaped** (`&`, `<`, `>`, `"`) before figures are inserted, so a label cannot inject markup.
4. **`<html lang>`** set to the language of the i18n file used.
5. **CSS small and inline**: system font stack, a max width for reading, `svg{max-width:100%;height:auto}` so charts shrink on phones.
6. **Rebuild, never edit**: the file is an output. A hand edit is caught by `report-trace.ts check`.

## Several languages

Build once per language with `REPORT_LANG=<lang>` and the matching `i18n/<lang>.json`; figures are identical across files because they come from `results.json`, never from the translation. Write each language to its own folder (for example `out/<lang>/`) so builds do not overwrite each other.

## What this is not

- Not a design system: colours and type are minimal and neutral on purpose. A branded or product dashboard goes to design-expert.
- Not live: the page states the run date in its sources. Re-run the analysis and rebuild for new data.
- Not interactive: hover titles on bars (`<title>` inside each `rect`) are the only interaction, and they need no script.
