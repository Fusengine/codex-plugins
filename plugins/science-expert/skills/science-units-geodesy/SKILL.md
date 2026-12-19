---
name: science-units-geodesy
description: Use when quantities carry units or positions sit on the Earth - dimensional analysis, unit conversion and checking, coordinate reference systems, datum transforms, projections, geodesic distance and area on the ellipsoid, time scales and time zones - proven with Bun + TypeScript (geographiclib-geodesic, proj4, js-quantities) or the Python standard library, with PROJ/pyproj and Pint only as an optional uv tier. Not for map rendering or UI (design and framework experts) or GPS/IMU sensor fusion (science-signals-sensors).
---

<objective>
Covers every computation where a number has a unit or a place on the Earth: dimensional
checks, conversions that refuse nonsense, CRS and datum handling, projections, geodesic
distance and area, and time scales. Each result is proven by an executed script against a
published value or an exact definition. Not covered: map rendering and UI, sensor fusion of
GPS with IMU (science-signals-sensors), integrators and dynamics (science-physics-simulation).
</objective>

# Units, geodesy and time

## Agent Workflow (mandatory)

Before any computation, run these in parallel (one `spawn_agent` call each when the agent has the tool, otherwise do them yourself):

1. **explore-codebase** - find units in use, coordinate conventions, existing geo helpers, tests
2. **research-expert** - re-check library versions and the published test values you will compare against
3. **mcp__context7__query-docs** - confirm each API you are about to call (geographiclib-geodesic, proj4, js-quantities)

Then run `command -v bun python3 uv` (skill `science-compute-verify`) and pick the first route that covers the task. After writing code, run **sniper**.

---

## Overview

| Task | Route A: Bun + npm | Route B: Python stdlib | Route C: uv (optional) |
|------|--------------------|------------------------|------------------------|
| Unit conversion | js-quantities | explicit factors, `fractions` | Pint |
| Dimension check | own exponent vectors | own exponent vectors | Pint |
| Geodesic distance, direct and inverse | geographiclib-geodesic | own Vincenty + `math` | pyproj `Geod` |
| CRS and projection | proj4 | none (state it) | pyproj with the PROJ database |
| Time zones | not verified here: use route B | `zoneinfo` (3.9+) | same as B |
| Time scales (UTC, TAI) | own offset from IERS Bulletin C | same | not verified here |

---

## Critical Rules

1. **Carry units to the end** - strip the unit once, at the boundary; a bare number crossing a function is a defect waiting for a conversion factor.
2. **Refuse nonsense** - an incompatible conversion must throw; prove it with a negative case in the test.
3. **State the CRS** - every coordinate pair has an EPSG code or a datum, an axis order and a unit; EPSG:4326 is latitude-longitude by definition, proj4 takes longitude-latitude by default.
4. **Ellipsoid, not sphere, when precision matters** - measure the haversine error on your own points before accepting it ([geodesics.md](references/geodesics.md)).
5. **Prove against a published value** - a geodesic library result is compared with a published test case, not with another run of itself.
6. **Time in UTC, zone for display** - store instants in UTC; report the tz database version; leap seconds are announced by IERS, never assumed.
7. **A missing tier is "not verified"** - never install uv or pyproj yourself; never state an oracle figure from memory.

---

## Architecture

```
scratch/compute/<topic>.ts      # Bun script, exact-version npm deps, lockfile kept
scratch/compute/<topic>.py      # python3 -I, standard library only (3.9 syntax)
scratch/compute/<topic>.uv.py   # PEP 723 header, only when uv exists
```

---

## Versions

Pinned versions:

```yaml
geographiclib-geodesic: "2.2.0 (2025-08-22, MIT; Bun/npm route)"
proj4: "2.23.0 (2026-11-12, MIT; Bun/npm route)"
js-quantities: "1.9.0 (2026-12-03, MIT; Bun/npm route)"
bun: "1.4.5 (route A, executed here)"
python: "3.9.6 stdlib: math, zoneinfo (route B, executed here)"
pyproj: "3.8.0 (2026-09-05; optional uv tier, needs Python >=3.12, not executed here)"
pint: "0.26.2 (2026-10-19; optional uv tier, needs Python >=3.12, not executed here)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Unit libraries** | [units-libraries.md](references/units-libraries.md) | conversion, offsets, what to do without a library |
| **Dimensional analysis** | [dimensional-analysis.md](references/dimensional-analysis.md) | checking a formula, Buckingham pi |
| **CRS and datums** | [crs-datums.md](references/crs-datums.md) | EPSG codes, WGS 84, axis order, datum shifts |
| **Projections** | [projections.md](references/projections.md) | choosing a projection, distortion, UTM |
| **Geodesics** | [geodesics.md](references/geodesics.md) | distance, azimuth, direct and inverse, haversine error |
| **Time** | [time-scales.md](references/time-scales.md) | UTC, TAI, leap seconds, tz database, DST gaps |
| **uv tier** | [uv-tier.md](references/uv-tier.md) | pyproj, Pint, when no npm equivalent exists |

### Templates

| Template | When to Use |
|----------|-------------|
| [geodesy-script.md](references/templates/geodesy-script.md) | distance proven against a published case, projection round trip (Bun) |
| [units-check.md](references/templates/units-check.md) | conversions, refused conversions, dimension algebra (Bun) |
| [geodesy-stdlib.md](references/templates/geodesy-stdlib.md) | same proof with `python3` only |
| [time-check.md](references/templates/time-check.md) | DST gap and overlap, UTC to TAI (`python3`) |
| [geodesy-pyproj-uv.md](references/templates/geodesy-pyproj-uv.md) | pyproj + Pint script, requires uv, not executed here |

---

## Quick Reference

```bash
command -v bun python3 uv                                   # which routes exist
bun add geographiclib-geodesic@2.2.0 proj4@2.23.0 js-quantities@1.9.0
bun run geodesy.ts                                          # route A
python3 -I geodesy_stdlib.py                                # route B
```

---

## Best Practices

### DO
- Put the published test value and its source URL in the script next to the assertion
- Test the round trip (direct then inverse, forward then inverse projection)
- Report library versions and the tz database version with every figure

### DON'T
- Convert units by a remembered factor; use an exact definition or a library
- Use haversine for a legal, survey or navigation figure
- Assume a leap second never comes: read IERS Bulletin C

---

## Related skills

- science-compute-verify
- science-numerics
- science-physics-simulation
- science-signals-sensors
- science-differential-testing
- $typescript-expert:ts-runtime-bun
