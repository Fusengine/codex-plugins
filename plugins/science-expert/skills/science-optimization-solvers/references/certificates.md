# Certificates: proving an answer without trusting the solver

Verified: 2026-12-17 | Sources: strong duality executed in [templates/milp-with-check.md](templates/milp-with-check.md) (primal 307.5, dual 307.5 on the relaxation); infeasibility-by-search design in [templates/solvers-uv.md](templates/solvers-uv.md) (not executed: requires uv); https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.milp.html (`mip_gap`, `mip_dual_bound`)

## Why this matters

A solver can have a bug, a loose tolerance or a time limit. A certificate is a small object that anyone can check without running the solver. Delivering the certificate turns "the solver says" into "this is verified".

## Certificates by problem

| Claim | Certificate | Check |
|-------|-------------|-------|
| Point is feasible | the point | recompute every constraint from the raw data, with a stated tolerance |
| LP optimal | primal point + dual point with equal objective | feasibility of both, objectives equal (strong duality; the template prints the gap, 0.0 in the example) |
| LP infeasible | a Farkas combination of constraints that is contradictory | check the combination by arithmetic; or report the solver's status with its tool and version |
| MILP optimal | incumbent + bound with gap 0 (or stated gap) | the incumbent is feasible; the bound comes from the relaxation (an upper bound for maximization) |
| Optimal by exclusion | "objective >= best + 1" shown infeasible by a second method | independent search (CP-SAT, exhaustive over a bounded box) |
| Local minimum | gradient ~ 0 and positive-definite Hessian | [nonlinear.md](nonlinear.md) |
| Convex optimum | KKT conditions hold | evaluate stationarity and complementary slackness numerically |

## Reading the executed example

The LP relaxation value (307.5) is an upper bound on any integer plan. The integer solution has value 307. Therefore no integer plan can exceed 307.5, and since objective values here are integers, none can exceed 307: the bound alone proves optimality of 307 after one more step (rounding the bound down because all profits are integers). The exhaustive search over a bounded box reached the same 307, which confirms it.

## Rules

- **Status and certificate travel together.** An objective without a status is not a result.
- **The check uses the raw data**, never the solver's internal model, so a modelling slip in the solver input cannot hide.
- **Tolerances are written down** (feasibility 1e-9 in the example) and justified by the data scale.
- **A time-limited run has a bound, not an optimum.** Report incumbent, bound and gap.
- **Do not claim infeasibility from one solver's status alone** when the decision matters: confirm with a second method or a combinatorial argument.

## Not verified

Farkas-certificate extraction from a specific solver (no solver exposes it in the executed routes).
