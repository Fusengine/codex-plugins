# Nonlinear optimization

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Himmelblau%27s_function (four local minima of value 0, locations to six decimals); executed in [templates/nonlinear-multistart.md](templates/nonlinear-multistart.md); https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.milp.html (scipy.optimize exists at 1.18; its method list was not re-read, so no method is recommended here)

## Why this matters

Nonlinear objectives have local minima, flat regions and scaling problems. A solver returns a point; whether it is the point you need is a separate question that needs evidence.

## What can be proven

| Claim | Evidence |
|-------|----------|
| Gradient is correct | compare with a central finite difference at random points (relative difference near 1e-8 with step 1e-6 in the executed example) |
| Point is a stationary point | gradient norm below a stated tolerance |
| Point is a local minimum | positive-definite Hessian there (second-order condition) |
| Point is the global minimum | only for convex problems, or by exhaustive/branch-and-bound search with bounds |
| Several minima exist | multistart from seeded random points, cluster the endpoints, report how many distinct ones |

## Rules

- **Check the gradient before optimizing.** An optimizer with a wrong gradient converges to a wrong point quietly.
- **Backtracking line search** (Armijo condition) makes plain gradient descent robust enough to serve as a reference and oracle.
- **Multistart.** One start finds one minimum (the executed example from (0.5, 0.5) reaches only (3, 2) of four). Report the number of starts, seed, bounding box and distinct minima found.
- **Scale the variables** so partial derivatives are of similar size; ill-conditioning shows as thousands of iterations (see `science-numerics`).
- **Constraints.** Penalty and barrier methods change the problem: prefer a formulation that fits LP/convex ([formulation.md](formulation.md)); if constraints remain, project onto them and re-check feasibility from the raw data.
- **Stopping rule.** Stop on gradient norm and on a maximum iteration count, and report which fired.

## Routes

- Bun and stdlib: own descent as in the template, as an oracle for any library result.
- Library methods (scipy.optimize: quasi-Newton, trust region, least squares): under uv, run the same certificates on their output; this skill did not execute them.

## Not verified

Which scipy.optimize method is best for which problem class: the page was not read in this run.
