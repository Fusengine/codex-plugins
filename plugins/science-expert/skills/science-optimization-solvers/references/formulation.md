# Formulating an optimization problem

Verified: 2026-12-17 | Sources: formulation executed in [templates/milp-with-check.md](templates/milp-with-check.md); method is textbook, no external figure

## Why this matters

Most wrong answers from a solver are wrong models. The solver is exact about a problem that is not the one you meant. Writing the model down before touching a library, and re-checking its answer from the raw data, catches this.

## Write the model in six lines

1. **Decision variables** with unit, domain (continuous, integer, binary) and bounds.
2. **Objective**: minimize or maximize, with the unit of the result.
3. **Constraints**: one line each, with the unit and where the number comes from.
4. **Data**: the raw tables as plain arrays, kept separate from the model code so the independent check reads the same data.
5. **Class**: LP, MILP, convex, nonlinear, constraint satisfaction; the class chooses the solver ([lp-milp.md](lp-milp.md), [nonlinear.md](nonlinear.md), [uv-tier.md](uv-tier.md)).
6. **Size**: variables, constraints, integer variables: this decides whether the Bun solver is enough.

## Linearization tricks

| Need | Trick |
|------|-------|
| Absolute value in a minimized objective | `|x| = p + n`, `x = p - n`, `p, n >= 0` |
| Max of terms in a minimized objective | new variable `t >= each term`, minimize `t` |
| On/off with a threshold | binary `y`, `x <= M y`, `x >= m y`; choose M as the true bound, not an arbitrary large number (a loose M weakens the relaxation) |
| Either-or constraints | binary selector with big-M, each constraint relaxed by M when not selected |
| Fixed cost | binary `y`, cost `f y`, link `x <= M y` |
| Ratio objective | not linear in general: reformulate (fractional programming) or treat as nonlinear |

## Checks before solving

- Units consistent across a row (see `science-units-geodesy`); scale variables so coefficients are within a few orders of magnitude.
- Feasibility by inspection: set every variable to a trivially feasible value (often zero) and confirm the constraints accept it, or confirm the problem is meant to be infeasible-prone.
- Bounds: every integer variable has a finite bound or a constraint that bounds it, so the oracle can enumerate it.

## Checks after solving

- Status is `optimal` (not time limit, not cycled).
- The point satisfies every original constraint within a stated tolerance, recomputed from the raw data.
- The objective recomputed from the point equals the reported one.
- Constraint slack: which constraints bind; explain it in the report, it is the answer to "why this plan".
- On small instances the exhaustive optimum equals the solver's.
