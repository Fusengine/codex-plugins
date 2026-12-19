---
name: science-physics-simulation
description: Use when modelling or simulating a physical system - kinematics and dynamics, rigid bodies, 3D geometry (rotation matrices, quaternions, frames), collisions, springs and oscillators as physics, heat and diffusion, conservation laws, integrator choice for long runs, and validating a simulation against analytic solutions - proven with Bun + TypeScript written from scratch (no dependency) or the Python standard library, scipy solve_ivp only as an optional uv tier. Do not use for animation easing and springs in films or UI (motion-craft, design-motion), GPU rendering or game engines (graphics-games), or general linear algebra (science-numerics).
---

<objective>
Covers simulating physical systems with a proof attached: model and units first, the
integrator chosen from the system's invariants, conservation laws as tests, 3D rotations
with a stated convention, finite-difference diffusion with its stability limit, and
validation against analytic answers with a measured convergence order. Not covered:
animation easing (motion-craft, design-motion), GPU rendering and engines
(graphics-games), general linear algebra (science-numerics), sensor processing
(science-signals-sensors).
</objective>

# Physics Simulation

## Agent Workflow (mandatory)

Before any simulation, run in parallel (one `spawn_agent` call each when the agent has the tool, otherwise do them yourself):

1. **explore-codebase** - find existing models, units, integrators and tests
2. **research-expert** - re-check library versions and the analytic or published values you will compare against
3. **mcp__context7__query-docs** - confirm each library API you are about to call

Then run `command -v bun python3 uv` (skill `science-compute-verify`) and use the first route that covers the task. After writing code, run **sniper**.

---

## Overview

| Task | Route A: Bun + TypeScript | Route B: Python stdlib | Route C: uv (optional) |
|------|---------------------------|------------------------|------------------------|
| Oscillators, orbits, long runs | velocity Verlet, own code ([simulation-harness.md](references/templates/simulation-harness.md)) | same algorithm with `math` | scipy `solve_ivp` as an oracle |
| 3D orientation | own quaternion kit ([quaternion-rotation.md](references/templates/quaternion-rotation.md)) | tuples and `math` | scipy `Rotation` |
| Heat and diffusion | finite differences ([heat-diffusion.md](references/templates/heat-diffusion.md)) | same | scipy sparse solvers |
| Implicit steps, tridiagonal solves | `science-numerics` | `science-numerics` | `science-numerics` |

---

## Critical Rules

1. **Units on every state variable** - SI inside the code, conversion at the boundary; a bare number is a defect.
2. **Validate against an analytic case first** - closed form, then measure the convergence order; a wrong order is a bug even when the error looks small ([validation.md](references/validation.md)).
3. **Conservation as a test** - report the maximum relative deviation of energy, momentum or norm over the run, with a negative control that must fail ([conservation-checks.md](references/conservation-checks.md)).
4. **Symplectic integrator for long conservative runs** - Euler is never acceptable for oscillations or orbits; measured energy growth factor 1.3e17 in 100 periods ([integrators.md](references/integrators.md)).
5. **State the rotation convention** - quaternion order, active or passive, composition order; renormalize and test the norm ([rotations-3d.md](references/rotations-3d.md)).
6. **Respect stability limits** - explicit diffusion needs `alpha dt / dx^2 <= 1/2` ([pde-basics.md](references/pde-basics.md)).
7. **A missing tier is "not verified"** - never install uv or scipy yourself; never quote an oracle figure from memory.

---

## Architecture

```
sim/model.ts        # equations, parameters, units (no time stepping)
sim/integrator.ts   # Euler/Verlet/RK4 steps, knows no physics
sim/observables.ts  # energy, momentum, norms
sim/validate.ts     # analytic case, convergence order, conservation tests
```

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (route A, templates executed here 2026-12-17)"
python: "3.9.6 stdlib: math, cmath (route B, own RK4/Verlet)"
gl-matrix: "3.4.4 (2025-08-08, optional npm helper, not used by the templates)"
quaternion: "2.2.0 (2025-09-17, optional npm helper, not used by the templates)"
scipy: "1.18.1 (2026-08-21; optional uv tier for solve_ivp oracle, needs Python >=3.12, not executed here)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Modelling** | [modelling.md](references/modelling.md) | from a physical statement to equations and an assumptions table |
| **3D rotations** | [rotations-3d.md](references/rotations-3d.md) | matrices, quaternions, Euler pitfalls, frames |
| **Rigid bodies** | [rigid-bodies.md](references/rigid-bodies.md) | inertia, Newton-Euler, collision impulses |
| **Integrators** | [integrators.md](references/integrators.md) | Euler vs Verlet vs RK4, energy drift, dt |
| **Conservation** | [conservation-checks.md](references/conservation-checks.md) | invariants as tests with tolerances |
| **PDE basics** | [pde-basics.md](references/pde-basics.md) | heat/diffusion on a grid, CFL, boundaries |
| **Validation** | [validation.md](references/validation.md) | analytic cases, convergence order, stating agreement |

### Templates

| Template | When to Use |
|----------|-------------|
| [simulation-harness.md](references/templates/simulation-harness.md) | model + integrator + conservation test + convergence order (Bun) |
| [quaternion-rotation.md](references/templates/quaternion-rotation.md) | quaternion kit proven against rotation matrices (Bun) |
| [heat-diffusion.md](references/templates/heat-diffusion.md) | 1D heat equation vs analytic solution and stability limit (Bun) |

---

## Quick Reference

```bash
command -v bun python3 uv          # which routes exist
bun sim.ts                         # harness: order + energy drift, exit code 1 on failure
bun quat.ts && bun heat.ts         # quaternion proof, diffusion proof
```

---

## Best Practices

### DO
- Write the assumptions table and the invariants before the first line of code
- Report measured error, tolerance and step size together
- Halve the step and check the error shrinks by `2^order`

### DON'T
- Use explicit Euler for anything that oscillates
- Compare Euler angles component by component, or quaternions without the `q`/`-q` equivalence
- Say "matches" without a number and a tolerance

---

## Related skills

- science-compute-verify
- science-numerics
- science-units-geodesy
- science-signals-sensors
- science-differential-testing
- motion-craft
- design-motion
- graphics-games
- $typescript-expert:ts-runtime-bun
