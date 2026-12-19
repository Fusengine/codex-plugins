---
name: pde-basics
description: Finite differences for diffusion and wave-type equations, explicit versus implicit schemes, the stability number and the CFL condition
when-to-use: Heat, diffusion or transport on a grid; any time step tied to a grid spacing
---

# Finite Differences for PDEs

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Heat_equation, https://en.wikipedia.org/wiki/Courant%E2%80%93Friedrichs%E2%80%93Lewy_condition. Numbers from [templates/heat-diffusion.md](templates/heat-diffusion.md), executed 2026-12-17.

## 1D heat equation

`u_t = alpha * u_xx` (alpha in m^2/s). Explicit scheme FTCS (forward time, centred space):

`u[i] <- u[i] + r * (u[i-1] - 2 u[i] + u[i+1])`, with `r = alpha * dt / dx^2`.

- Stable only for `r <= 1/2`. Measured: `r = 0.5` stays bounded (max |u| 0.61), `r = 0.6` reaches 289 where the physical maximum is 1.
- Second order in space when `dt` is tied to `dx^2`: halving `dx` cut the error by 4.00 (order 2.00).
- The cost of the stability limit: halving `dx` quarters `dt`, so a 2x finer grid costs 8x in 1D.

## Choosing a scheme

| Need | Scheme |
|------|--------|
| Quick, small grid, smooth data | Explicit FTCS with `r <= 0.4` |
| Large dt or fine grid | Implicit (backward Euler or Crank-Nicolson): a tridiagonal solve each step, see `science-numerics` (`references/sparse.md`) |
| Advection / waves | Upwind or Lax-Wendroff with CFL number `c * dt / dx <= 1`; the CFL condition is necessary for convergence of explicit schemes |
| 2D/3D | Same idea; the stability limit tightens to `r <= 1/4` (2D) and `1/6` (3D) for the standard stencil |

## Boundary conditions

Dirichlet (fixed value), Neumann (fixed flux, use a mirror ghost cell), periodic. Test each: a constant field with insulated (Neumann) walls must stay constant, and total heat must be conserved.

## Checks that catch most errors

- Maximum principle: with no sources the solution stays between its initial minimum and maximum.
- Compare with a single sine mode (closed form) and measure the convergence order.
- Change the grid, not only `dt`, and see the answer converge.

Out of scope here: fluid dynamics (Navier-Stokes), finite elements, GPU solvers.
