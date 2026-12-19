---
name: modelling
description: From a physical statement to equations, state variables, units and an assumptions table before any code
when-to-use: Starting any simulation, or when a result looks physically wrong
---

# Modelling a Physical System

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Symplectic_integrator (structure of Hamiltonian systems), https://en.wikipedia.org/wiki/Heat_equation

## Why this comes first

A simulation that runs is not a simulation that is right. Most wrong results come from the model (a missing force, a wrong sign, mixed units), not from the integrator. Writing the model down first gives you something to test against.

## Steps

1. **State the question** in one sentence with the quantity wanted and the accuracy needed ("landing position within 1 m").
2. **List state variables with units** (position m, velocity m/s, angle rad, temperature K). A variable without a unit is a defect.
3. **Write the equations** as `d(state)/dt = f(state, t, parameters)`. Second-order equations become first-order pairs.
4. **Write the assumptions table**, one row per simplification:

| Assumption | Effect if false | How to test it |
|------------|-----------------|----------------|
| No air drag | Range overestimated | Add a drag term, compare the answer |
| Point mass | Rotation ignored | See [rigid-bodies.md](rigid-bodies.md) |
| Constant gravity | Error grows with altitude | Compare with an inverse-square run |

5. **Find the invariants** the exact system has (energy, momentum, angular momentum, mass): they become tests ([conservation-checks.md](conservation-checks.md)).
6. **Find an analytic case** (a limit where the answer is known): it becomes the first test ([validation.md](validation.md)).
7. **Choose the integrator** from the invariants ([integrators.md](integrators.md)).

## Separate three parts in code

- **Model**: the function `f`, parameters, units. No time stepping.
- **Integrator**: advances the state, knows nothing about the physics.
- **Observables**: energy, momentum, diagnostics computed from the state.

[templates/simulation-harness.md](templates/simulation-harness.md) shows this split and runs.

## Units

Use SI inside the code and convert at the boundary (see `science-units-geodesy`). Check the dimension of every term of an equation; a sum of metres and seconds is a bug the compiler will not find.
