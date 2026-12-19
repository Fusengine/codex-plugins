---
name: conservation-checks
description: Energy, momentum, angular momentum and mass invariants written as automated tests with stated tolerances
when-to-use: Every simulation; before trusting any long run
---

# Conservation Checks as Tests

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Symplectic_integrator (bounded energy error of symplectic methods), measured values from [templates/simulation-harness.md](templates/simulation-harness.md)

## Why

A conserved quantity is a free oracle: it needs no reference solution, it detects wrong signs, missing terms and unstable steps, and it works on systems that have no closed form. If the exact system conserves it and your run does not, something is wrong.

## Table

| Quantity | Conserved when | Typical bug it exposes |
|----------|----------------|------------------------|
| Energy | No friction, no external work, time-independent forces | Wrong sign, missing term, unstable step |
| Linear momentum | No external force | Asymmetric force pair (action not equal to reaction) |
| Angular momentum | No external torque | Central force coded off-centre |
| Mass / amount | No sources or sinks | Flux leaks in a finite-volume scheme |
| Norm of a unit quaternion | Always | Missing renormalization |

## How

1. Compute the quantity at every step from the state (observables module).
2. Report the **maximum relative deviation** over the run, not the final value (a value that comes back by chance would hide a spike).
3. Fix a tolerance from the method: a symplectic method gives a bounded deviation of order `dt^p`; a non-symplectic one gives growth you can fit. Write the tolerance in the test with its reason.
4. Add a **negative control**: run a method known to drift (explicit Euler) and assert the test fails. A check that cannot fail proves nothing; the harness does this (Euler drift 1.29e+17).
5. With dissipation, test the balance instead: `E_initial - E_final = work done by friction`.

## Pitfalls

- Relative deviation divides by the initial value: use an absolute scale when that value is zero.
- A quantity conserved exactly by the equations may be only approximately conserved by the scheme; the tolerance must follow `dt`, so test it at two step sizes.
