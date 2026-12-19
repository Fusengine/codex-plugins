---
name: provenance-format
description: The one-line provenance format for every figure (value, runtime and version, command, source, date), the forms for external and unverified figures, and a re-run check
when-to-use: Writing the report of any computation, or rechecking a figure someone else stated
keywords: provenance, proof line, not verified, re-run, runtime version, command, source, date
priority: critical
related: runtime-detection.md, constants-provenance.md, templates/compute-script-ts.md
---

# Provenance format

**Load when:** reporting a figure, or when an existing figure must be rechecked.

Verified: 2026-12-17 | Sources: produced by the two templates of this skill (`templates/compute-script-ts.md`, `templates/compute-script-py.md`), executed 2026-12-17.

---

## The line

```
<label> = <value> — <runtime>@<version> — <command> — <source> — <date>
```

| Field | Content |
|-------|---------|
| `label = value` | what the number is, exactly as it will appear in the answer |
| `runtime@version` | `bun@1.4.5`, `python@3.9.6`, or `uv@<version>` with the interpreter used |
| `command` | the command that reproduces the line from the script folder |
| `source` | official URL for an external figure (constant, rate, test vector), `spec` when the figure follows from the stated inputs alone |
| `date` | ISO date of the run (and of the retrieval, for an external source) |

Real output of the two templates (the fictional savings plan of the examples):

```
12500.00 at 3.75 % over 10 years = 18063.05 — bun@1.4.5 — bun run compute.ts — spec — 2026-12-17
12500.00 at 3.75 % over 10 years = 18063.05 — python@3.9.6 — python3 -I compute.py — spec — 2026-12-17
```

Two runtimes agreeing on the same figure is the strongest cheap evidence there is; report both lines.

## Forms for what could not be proven

| Case | Line |
|------|------|
| tier 3 needed, uv absent | `<label> = not verified — needs uv for <library>` |
| figure only available from a document | `<label> = <value> — secondary — <URL> — <date> — not recomputed` |
| invented algorithm without executed proof | not delivered: say so, do not hedge |
| bound instead of point | `<label> in [<lo>, <hi>] — <runtime@version> — <command> — <source> — <date>` |

## Re-checking an existing figure

1. Find or write the script that produces it; run it; paste the line.
2. If the new line differs from the stated figure, the stated figure is wrong until shown otherwise: report both with their lines.
3. Never "confirm" a figure by reasoning that it looks plausible; an unrun check is `not verified`.

## In the report

List every provenance line under `proof`, each re-runnable with one command (the agent's Completion Criteria). Scratch scripts and their lock files stay under the task's scratch folder and are named in the report.
