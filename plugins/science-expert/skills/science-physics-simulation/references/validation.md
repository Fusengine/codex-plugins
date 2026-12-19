---
name: validation
description: Validating a simulation against analytic cases, measuring convergence order and judging agreement with a stated tolerance
when-to-use: Before reporting any simulation result, and after every change to a model or integrator
---

# Validating a Simulation

Verified: 2026-12-17 | Sources: measured by [templates/simulation-harness.md](templates/simulation-harness.md) and [templates/heat-diffusion.md](templates/heat-diffusion.md), executed 2026-12-17 on Bun 1.4.5

## The ladder (stop at the first rung that fails)

1. **Units and dimensions** of every term.
2. **Analytic limit**: a case with a closed form (oscillator, free fall, a single heat mode, a circular orbit). Error must be small and shrink with the step.
3. **Convergence order**: run with `dt` and `dt/2`, compute `p = log2(e1 / e2)`; it must match the method's order (measured: Euler 1.11, Verlet 2.00, RK4 4.00). A wrong order means a bug even when the error looks small.
4. **Invariants** ([conservation-checks.md](conservation-checks.md)).
5. **Symmetry and limits**: time reversal for reversible methods, zero input gives zero output, doubling a parameter scales the answer as expected.
6. **Independent reference**: a second implementation by a different method, or published data. The scipy `solve_ivp` oracle is optional (requires uv); without it use two integrators of different families and compare.

## Stating agreement

Never write "matches". Write the tolerance and the measured error: "max abs error 8.7e-4 against the closed form at t = 500 s, tolerance 1e-3". Pick the tolerance before running, from the accuracy the question needs.

## Convergence test template

```text
err(dt) for dt = h, h/2, h/4
p_k = log2(err(dt_k) / err(dt_{k+1}))     # should be near the method order and stable
```

If `p` drifts as `dt` shrinks, round-off or a lower-order boundary treatment limits the run: report it, do not hide it.

## When no reference exists

The model may be new or invented. Then the proof is the ladder minus rung 2: invariants, convergence on a manufactured solution (choose a function, derive the source term that makes it exact, check the code recovers it), and a stated "not validated against reality" line.
