# Optional tier: industrial solvers under uv (HiGHS, CP-SAT, CVXPY, Z3)

Verified: 2026-12-17 | Sources: https://docs.astral.sh/uv/guides/scripts/ (inline metadata, `uv run`, `exclude-newer`), https://pypi.org/pypi/scipy/json (1.18.1, Python >=3.12), https://pypi.org/pypi/ortools/json (9.15.6755, Python >=3.9), https://pypi.org/pypi/cvxpy/json (1.9.4, Python >=3.11), https://pypi.org/pypi/z3-solver/json (5.5.0.0), https://developers.google.com/optimization/cp/cp_solver (CP-SAT works over the integers: scale non-integer terms to integers), https://www.cvxpy.org/tutorial/dcp/index.html (DCP rules: Minimize(convex) or Maximize(concave); constraints affine == affine, convex <= concave, concave >= convex; `is_dcp()`), https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.milp.html

## Why this tier exists

Bun and the standard library solve small problems exactly and can prove them. Large MILPs, scheduling with many logical constraints, convex programs of real size and SAT/SMT queries need an industrial solver, and none has a verified npm equivalent. These run only where uv exists; otherwise the answer is "not verified: needs uv for <solver>" with whatever the small exact route established.

## Which solver for which problem

| Problem | Solver | Why | Proof pattern |
|---------|--------|-----|---------------|
| Large LP / MILP | HiGHS via `scipy.optimize.milp` (scipy 1.18.1) | deterministic, reports status, `mip_gap` | re-check from raw data, gap, [templates/solvers-uv.md](templates/solvers-uv.md) |
| Scheduling, assignment, logic | OR-Tools CP-SAT (ortools 9.15.6755) | integer variables and rich constraints | prove optimality by showing "better" infeasible |
| Convex programs | CVXPY 1.9.4 | states problems in DCP form, rejects non-convex ones | `is_dcp()` true, KKT check on the result |
| Constraints and properties over logic and arithmetic | Z3 (z3-solver 5.5.0.0) | SAT/SMT: satisfiable, unsatisfiable, models | an `unsat` answer is the proof of a property; a `sat` model is checked by evaluation |

## Rules

Generic uv rules (inline metadata, exact pins, `exclude-newer`, lock file, commands) are owned by [uv-pep723.md](../../science-compute-verify/references/uv-pep723.md); this page adds only the solver rules.

- **Detect and never install.** `command -v uv`; missing means "not verified" for these parts.
- **Python version.** scipy 1.18.1 needs Python >=3.12, cvxpy 1.9.4 >=3.11: the script header declares `requires-python = ">=3.12"`; how uv selects or downloads that interpreter was not verified here.
- **CP-SAT is integer-only.** Multiply fractional data by a common factor, solve, divide back, and state the factor.
- **CVXPY: DCP first.** If `is_dcp()` is false, the problem is not accepted as convex: reformulate or leave the solver; do not silence it.
- **Z3 answers.** `unsat` proves the negated property for the encoded model; the encoding is the part to review, so state it in plain language beside the query. An `unknown` result is "not verified".
- **Report versions.** solver name and version in the provenance line of every figure.

## Not verified

Everything in this tier was documented from the pages above and the registries; no script ran (uv absent). The Z3 and CVXPY APIs were not exercised: no snippet is given for them.
