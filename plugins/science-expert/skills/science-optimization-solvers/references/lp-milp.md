# Linear and mixed-integer programming

Verified: 2026-12-17 | Sources: https://registry.npmjs.org/yalps (0.6.4, 2025-12-24) and https://github.com/IanManske/YALPS (README: geared to small problems, hundreds of variables or constraints; solver keeps a dense matrix; for very large or integral problems use a professional solver), https://registry.npmjs.org/javascript-lp-solver (1.2.0, 2026-11-28, Unlicense), https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.milp.html (HiGHS wrapper); executed in [templates/milp-with-check.md](templates/milp-with-check.md), [templates/exact-small-py.md](templates/exact-small-py.md)

## Why this matters

LP and MILP cover planning, blending, allocation and scheduling. They have exact certificates, so the proof is cheap: duality for LP, the gap and an independent re-check for MILP.

## Routes

| Size and kind | Route | Evidence here |
|---------------|-------|----------------|
| Small LP or MILP (up to hundreds of variables) | Bun + `yalps` 0.6.4 | executed template: status, independent check, exhaustive optimum, duality |
| Small combinatorial (knapsack, assignment) | own DP, Python stdlib or TypeScript | executed, against exhaustive search |
| Large or hard MILP | HiGHS through scipy `milp`, or OR-Tools, under uv | [templates/solvers-uv.md](templates/solvers-uv.md), not executed |

`javascript-lp-solver` 1.2.0 exists as an alternative (YALPS is its documented rewrite); only YALPS was executed here.

## YALPS facts (from its README and shipped types, version 0.6.4)

- `solve(model, options)` returns `{ status, result, variables }`; statuses: `optimal`, `infeasible`, `unbounded`, `timedout`, `cycled`.
- Model keys: `direction`, `objective`, `constraints`, `variables`, `integers`, `binaries`; constraint bounds `min`, `max`, `equal`; helpers `lessEq`, `greaterEq`, `equalTo`, `inRange`.
- `timedout` on an integer problem means the best point found so far is returned (or `NaN` if none): never report it as optimal.
- Zero-valued variables are omitted from the result by default; `includeZeroVariables` is an option.
- No unrestricted (negative) variables: shift or split variables (`x = p - n`).

## Rules

- **Status gate.** Accept `optimal` only; print the status next to every objective.
- **Gap.** For a time-limited MILP report the gap between the incumbent and the bound; HiGHS through scipy exposes `mip_gap` and a `time_limit` option.
- **Degeneracy and cycling.** A `cycled` status is rare; rerun with `checkCycles: true` and report it if it persists.
- **Tolerances.** Integer solutions are returned as floats: round and re-check feasibility exactly; never assume `x === Math.round(x)`.
- **Integrality gap.** LP relaxation value minus integer optimum (0.5 in the executed example) tells how much the integer restriction costs and bounds how far any heuristic can be from optimal.
- **Sensitivity.** Dual values (shadow prices) say what one more unit of a binding resource is worth; compute them from the dual problem ([certificates.md](certificates.md)), not from rerunning guesses.

## Not verified

Performance of YALPS above the sizes in its README; `javascript-lp-solver` behaviour; HiGHS and OR-Tools runs (uv not available).
