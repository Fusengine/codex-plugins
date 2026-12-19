---
name: science-compute-verify
description: Use when any number, constant, conversion or result must appear in an answer, a document or code - computing it with an executed script on the first available runtime (Bun + TypeScript, Python standard library, then uv only if installed), exact or high-precision arithmetic, interval bounds, and a provenance line for each figure; also when an existing figure must be rechecked. Not for proving a whole implementation against a reference (science-differential-testing) or floating-point error analysis of an algorithm (science-numerics).
---

<objective>
Produces a figure the only trustworthy way: an executed script, exact or bounded
arithmetic, and a provenance line stating runtime, command, source and date. Covers
runtime detection (Bun first, Python standard library next, uv only if present), exact
arithmetic, interval bounds, physical constants from NIST, and rechecking existing
figures. Not covered: proving an implementation against a reference
(science-differential-testing), floating-point error analysis (science-numerics),
money rules and rounding law (science-accounting).
</objective>

# Computing and verifying a figure

## Agent Workflow (mandatory)

Before the first computation, spawn in parallel, one `spawn_agent` call each:

1. **explore-codebase** - existing scripts, tests, data files, units and constants already in use
2. **research-expert** - official source and edition of every constant, rule or library version the task needs
3. **mcp__context7__query-docs** - the API of the library actually used (decimal.js, mathjs), before writing a call

Then run the detection in [runtime-detection.md](references/runtime-detection.md). After the script, run **sniper** on any file kept in the repository.

---

## Overview

| Need | Route | Reference |
|------|-------|-----------|
| A number that must be right | script on the first available tier, assert against a second route, print the provenance line | [provenance-format.md](references/provenance-format.md) |
| Exact money, ratios, big integers | `bigint`, decimal.js, mathjs fractions / `decimal`, `fractions` | [exact-arithmetic.md](references/exact-arithmetic.md) |
| A value compared with a limit | interval with outward rounding | [interval-bounds.md](references/interval-bounds.md) |
| A physical constant | NIST CODATA listing, value + uncertainty + edition + date | [constants-provenance.md](references/constants-provenance.md) |
| A figure needing scipy, sympy, OR-Tools | uv only if installed; else "not verified" | [uv-pep723.md](references/uv-pep723.md) |

---

## Critical Rules

1. **No number from memory** - every figure in an answer comes from a script that ran, or from an official page read in this session with its URL and date.
2. **Detect, then choose** - `command -v bun python3 uv`; first tier that covers the task wins (Bun, then `python3` stdlib, then uv). Tiers are never assumed.
3. **uv is optional** - a task that needs a tier-3 library without uv ends as `not verified - needs uv for <library>`. The agent never installs uv, Bun or Python and never runs `pip install` on the system interpreter.
4. **Two routes per figure** - a second algorithm, library or language must reproduce the figure before it is printed; one route is a guess with a script around it.
5. **Never floats for exactness** - money, ratios and equality tests use integers, rationals or decimals with the precision and rounding mode set explicitly (decimal.js defaults to 20 digits and half-up).
6. **Dependencies in scratch** - exact versions, lock file kept with the script, nothing added to the repository; each library checked with `bun info <package>@<version> version`.
7. **Constants from the primary source** - NIST CODATA listing, edition named, uncertainty carried; derived constants computed, not recalled.
8. **A provenance line per figure** - value, runtime@version, command, source, date; unprovable figures carry their `not verified` form.

---

## Architecture

```
scratch/compute/                 # task folder, never the repository
├── package.json + bun.lock      # exact npm versions (tier 1)
├── compute.ts | compute.py      # one script per topic, asserts before it prints
└── out.txt                      # the provenance lines, pasted into the report
```

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (authoring machine, 2026-12-17)"
python-stdlib: "3.9 floor (system python3 3.9.6), no third-party package"
decimal.js: "10.6.0 (2025-07-06)"
mathjs: "15.3.0 (2026-11-23)"
uv: "0.13.17 (2026-12-16), optional tier 3, never required"
sympy: "1.14.0 (tier 3; requires mpmath<1.4)"
mpmath: "1.3.0 when paired with sympy 1.14.0 (latest is 1.4.1, 2026-03-15)"
codata: "2022 adjustment (NIST listing read 2026-12-17)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Runtime tiers** | [runtime-detection.md](references/runtime-detection.md) | start of every task; a library may be missing |
| **Bun + TypeScript** | [bun-typescript.md](references/bun-typescript.md) | tier 1 commands, lockfile, bigint and JSON pitfalls |
| **Python stdlib** | [python-stdlib.md](references/python-stdlib.md) | tier 2, what exists on 3.9, isolated mode |
| **uv + PEP 723** | [uv-pep723.md](references/uv-pep723.md) | only when uv is installed |
| **Exact arithmetic** | [exact-arithmetic.md](references/exact-arithmetic.md) | choosing int, rational or decimal; default precision traps |
| **Interval bounds** | [interval-bounds.md](references/interval-bounds.md) | a result is compared with a threshold |
| **Constants** | [constants-provenance.md](references/constants-provenance.md) | any physical constant |
| **Provenance** | [provenance-format.md](references/provenance-format.md) | reporting or rechecking a figure |

### Templates

| Template | When to Use |
|----------|-------------|
| [compute-script-ts.md](references/templates/compute-script-ts.md) | Bun script: exact figures, two routes, provenance output |
| [compute-script-py.md](references/templates/compute-script-py.md) | Python stdlib script (3.9-safe) plus the marked uv variant |

---

## Quick Reference

```bash
for t in bun python3 uv; do command -v "$t" >/dev/null && echo "$t: yes" || echo "$t: no"; done
bun add --exact decimal.js@10.6.0 && bun run compute.ts      # tier 1, in a scratch folder
python3 -I compute.py                                       # tier 2, isolated mode
uv run compute_uv.py                                        # tier 3, only if uv exists
```

---

## Best Practices

### DO
- Put the assertion before the `console.log`: a wrong figure must stop the script
- Report the same figure from two runtimes when both are available
- Keep the script and its lock file so the line can be reproduced with one command
- State the working precision and the rounding mode next to the figure

### DON'T
- Quote a constant, rate or version you did not read in this session
- Compare floats with `==`, or sum money in binary floating point
- Install a runtime or a system package to make a figure computable
- Treat a plausible-looking figure as verified

---

## Related skills

- science-differential-testing
- science-numerics
- science-accounting
- science-security-math
- $typescript-expert:ts-runtime-bun
- $solid:solid-python
