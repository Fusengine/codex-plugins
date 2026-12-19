---
name: integrators
description: Choosing Euler, velocity Verlet or RK4 from the invariants of the system, with measured order and energy drift
when-to-use: Choosing or changing a time-stepping method, or when energy drifts in a long run
---

# Integrators

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Verlet_integration, https://en.wikipedia.org/wiki/Symplectic_integrator. Numbers below come from [templates/simulation-harness.md](templates/simulation-harness.md), executed 2026-12-17 (Bun 1.4.5, unit-mass oscillator, period 1 s, dt = 0.01 s).

## Decision

| Situation | Method | Why |
|-----------|--------|-----|
| Conservative system (orbits, oscillators, molecules), long run | Velocity Verlet or another symplectic method | Energy error stays bounded instead of growing |
| Short run, smooth non-conservative system, accuracy per step matters | RK4 | Fourth order |
| Stiff system (fast decaying modes) | Implicit method (backward Euler, trapezoid) | Explicit methods need absurdly small steps |
| Never | Explicit Euler | First order and gains energy on oscillations |

## Measured behaviour

| Method | Order measured (expected) | Max relative energy deviation over 100 periods |
|--------|---------------------------|-----------------------------------------------|
| Explicit Euler | 1.11 (1) | 1.29e+17 (grows geometrically) |
| Velocity Verlet | 2.00 (2) | 9.87e-4 (bounded) |
| RK4 | 4.00 (4) | 8.54e-6 (slow drift) |

RK4 beats Verlet over one period but a symplectic method wins when the run is long enough: check which regime you are in by running both and plotting energy against time.

## Choosing dt

- Resolve the fastest physical time scale with at least 20 steps per period for second-order methods.
- Halve `dt` and check the answer changes by the expected factor (`2^order`): [validation.md](validation.md).
- Variable-step control belongs to a library solver; if you need one, the scipy `solve_ivp` oracle is an optional uv tier, and without uv you prove the fixed-step code with the convergence test.

## Pitfalls

- Verlet needs the force at the new position: compute acceleration once per step and reuse it.
- Velocity-dependent forces (drag, magnetic) break the symplectic property of plain Verlet; say so and test the energy balance including the dissipation.
- Floating-point round-off adds a random walk to the energy; for very long runs measure it separately by comparing float and higher-precision runs (`science-compute-verify`).
