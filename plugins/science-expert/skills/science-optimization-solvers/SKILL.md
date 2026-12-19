---
name: science-optimization-solvers
description: Use when a problem is to minimize, maximize or satisfy constraints - linear, mixed-integer, nonlinear, small combinatorial (knapsack, assignment), scheduling and constraint programming, SAT/SMT - choosing the solver and proving the answer (status, independent feasibility re-check, duality certificate, exhaustive oracle). Runs on Bun + TypeScript (yalps) and Python standard-library dynamic programming; HiGHS via scipy, OR-Tools CP-SAT, CVXPY and Z3 are an optional uv tier. Not for graph algorithms with a direct method (science-algorithm-design) or statistical model fitting (science-statistics-forecasting).
---

<objective>
Covers turning a decision problem into a model, solving it with the first verified route
(yalps on Bun, exact dynamic programming on the Python standard library, industrial solvers
under uv when present) and proving the answer: status, independent re-check from the raw
data, certificates (duality, bound, infeasibility of a better point), exhaustive oracle on
small instances. Not covered: graph algorithms with a direct method (science-algorithm-design),
statistical model fitting (science-statistics-forecasting), production solver integration in
another language (handoff through the lead).
</objective>

# Optimization and solvers

## Agent Workflow (mandatory)

Before modelling, run in parallel (one `spawn_agent` call each when the agent has the tool, otherwise do them yourself):

1. **explore-codebase** - find existing models, data files, units, solver usage
2. **research-expert** - re-check solver versions and the documented behaviour of statuses and options
3. **mcp__context7__query-docs** - confirm each solver API you are about to call

Then `command -v bun python3 uv` (skill `science-compute-verify`) and take the first route that covers the problem size. After writing code, run **sniper**.

---

## Overview

| Problem class | Route A: Bun | Route B: Python stdlib | Route C: uv (optional) |
|---------------|--------------|------------------------|------------------------|
| LP / MILP, small | yalps 0.6.4 | none needed | HiGHS via scipy `milp` |
| Knapsack, assignment, small combinatorial | own DP in TypeScript | exact DP (executed) | OR-Tools CP-SAT |
| Nonlinear, smooth | own descent + certificates (executed) | same logic | scipy.optimize (not read here) |
| Convex, large | none verified | none | CVXPY |
| Logic, SAT/SMT | none verified | none | Z3 |

---

## Critical Rules

1. **Formulate before solving** - variables, objective, constraints, data, class, size written down ([formulation.md](references/formulation.md)).
2. **Status gates every result** - only `optimal` is a result; a time-limited run is an incumbent with a bound.
3. **Re-check from the raw data** - the returned point is verified against the original numbers, not the solver's model.
4. **Give a certificate** - duality, a bound with gap, infeasibility of a better point, or a second-order condition ([certificates.md](references/certificates.md)).
5. **Oracle on small instances** - exhaustive or DP optimum equals the solver's, on seeded random instances.
6. **Global claims need convexity or a search** - multistart finds minima, it does not prove global optimality.
7. **A missing tier is "not verified"** - never install uv or any solver; say what the small exact route established.

---

## Architecture

```
scratch/compute/<problem>.ts      # model + solve + raw-data check + oracle (bun run)
scratch/compute/<problem>.py      # exact DP / oracle, python3 -I
scratch/compute/<problem>.uv.py   # PEP 723 header, only when uv exists
```

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (route A, executed here)"
yalps: "0.6.4 (2025-12-24, MIT; Bun/npm route, small LP and MILP)"
python: "3.9.6 stdlib: dynamic programming, itertools (route B, executed here)"
scipy: "1.18.1 (2026-08-21; HiGHS milp; optional uv tier, needs Python >=3.12, not executed here)"
ortools: "9.15.6755 (2026-01-14; CP-SAT; optional uv tier, not executed here)"
cvxpy: "1.9.4 (2026-11-28; optional uv tier, needs Python >=3.11, not executed here)"
z3-solver: "5.5.0.0 (2026-12-05; optional uv tier, API not verified)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Formulation** | [formulation.md](references/formulation.md) | any new problem, linearization tricks |
| **LP and MILP** | [lp-milp.md](references/lp-milp.md) | yalps usage, statuses, gaps |
| **Nonlinear** | [nonlinear.md](references/nonlinear.md) | smooth objectives, multistart, local certificates |
| **Certificates** | [certificates.md](references/certificates.md) | proving an answer |
| **uv tier** | [uv-tier.md](references/uv-tier.md) | large, convex, scheduling, SAT/SMT problems |

### Templates

| Template | When to Use |
|----------|-------------|
| [milp-with-check.md](references/templates/milp-with-check.md) | MILP + raw-data check + exhaustive oracle + duality (Bun) |
| [nonlinear-multistart.md](references/templates/nonlinear-multistart.md) | gradient check, multistart, first and second order certificates (Bun) |
| [exact-small-py.md](references/templates/exact-small-py.md) | knapsack and assignment DPs vs exhaustive search (`python3`) |
| [solvers-uv.md](references/templates/solvers-uv.md) | HiGHS + CP-SAT optimality proof, requires uv, not executed here |

---

## Quick Reference

```bash
command -v bun python3 uv                  # which routes exist
bun add yalps@0.6.4 && bun run milp.ts     # route A
python3 -I exact_small.py                  # route B
```

---

## Best Practices

### DO
- Keep the raw data in arrays shared by the model and the checker
- Report status, objective, gap and tolerance with every result
- Explain which constraints bind: it is the practical answer

### DON'T
- Report an objective from a `timedout` run as optimal
- Use an arbitrary big-M: derive it from the data
- Call a multistart result a global optimum

---

## Related skills

- science-compute-verify
- science-algorithm-design
- science-numerics
- science-differential-testing
- science-statistics-forecasting
- $typescript-expert:ts-runtime-bun
