---
name: ode-integration
description: Numerical integration of ODEs - explicit versus implicit methods, stiffness, step control, order-of-accuracy tests, scipy solve_ivp method choice
when-to-use: Integrating y' = f(t, y), a solution blows up or needs tiny steps, choosing a method or step size, validating an integrator
---

# ODE Integration

Verified: 2026-12-17 | Sources: measured by [numerics-methods.md](templates/numerics-methods.md) and the stiff demo below; scipy.integrate solver list and `solve_ivp(method='RK45')` default (Context7 `/scipy/scipy`, scipy/integrate/__init__.py and _ivp/ivp.py).

## Pick by stiffness

A problem is stiff when stability, not accuracy, limits the explicit step: fast decaying modes next to slow ones. Symptoms: explicit solvers take enormous numbers of tiny steps, or oscillate and blow up.

| Class | Methods | Use |
|-------|---------|-----|
| Non-stiff, smooth | explicit Runge-Kutta (RK4 fixed step in the template; RK23, RK45, DOP853 in scipy) | default |
| Stiff | implicit: Radau (order 5), BDF (orders 1-5), LSODA (switches automatically) | decay rates differ by orders of magnitude |
| Long Hamiltonian runs (orbits, oscillators) | symplectic (Verlet, leapfrog) | bounded energy drift: see science-physics-simulation |

scipy `solve_ivp` defaults to `method='RK45'`; pass `method='Radau'` (optionally with `jac=`) for stiff problems. Optional tier, not executed here: see [uv-tier.md](uv-tier.md).

## Stiff demonstration (executed)

y' = -50 y, y(0) = 1, step h = 0.05, t = 1. Explicit Euler multiplies by (1 - 2.5) = -1.5 each step and grows; implicit Euler divides by 3.5 and decays.

```ts
// stiff-demo.ts - run: bun run stiff-demo.ts
// y' = -50 y, y(0) = 1, exact solution exp(-50 t). Step h = 0.05 is too large for explicit Euler.
const lambda = 50;
const h = 0.05;
const steps = 20; // t = 1
let explicit = 1;
let implicit = 1;
for (let i = 0; i < steps; i++) {
  explicit = explicit * (1 - lambda * h); // y_{n+1} = y_n + h f(y_n): factor -1.5
  implicit = implicit / (1 + lambda * h); // y_{n+1} = y_n + h f(y_{n+1}): factor 1/3.5
}
console.log(`exact ${Math.exp(-lambda).toExponential(2)}  explicit Euler ${explicit.toExponential(2)}  implicit Euler ${implicit.toExponential(2)}`);
if (!(Math.abs(explicit) > 1e3)) throw new Error("explicit Euler should blow up at this step");
if (!(Math.abs(implicit) < 1e-6)) throw new Error("implicit Euler should decay");
console.log("stiff-demo: OK");
```

```text
exact 1.93e-22  explicit Euler 3.33e+3  implicit Euler 1.31e-11
stiff-demo: OK
```

Explicit Euler ends at 3.33e+3 while the exact answer is 1.93e-22. The step is stable only when `h < 2/50`; that bound is the cost of explicitness.

## Prove the integrator before trusting it

1. **Known solution.** y' = -y has exp(-t). Compare at the end point.
2. **Order test.** Halve the step; the error must drop by 2^p. The template measured 4.06, 4.03, 4.02 for RK4 (p = 4). A lower observed order points to a bug, a non-smooth right-hand side or an event inside a step.
3. **Invariants.** Where the physics has a conserved quantity (energy, momentum, mass), track it; drift beyond what the order predicts is a defect.
4. **Step halving at the real problem.** Re-run at half the step or half the tolerance; the answer must change by less than your tolerance.

## Step control

Fixed steps are right for order tests and symplectic runs. Adaptive solvers estimate the local error from an embedded pair and adjust; set both `rtol` and `atol` ([tolerances.md](tolerances.md)). Components near zero need a meaningful `atol`, otherwise the solver chases noise. Treat events (a ball hitting the floor, a switch) as separate steps: integrate to the event, then restart.

## Errors accumulate

Global error is the sum of local errors amplified by the problem; over long horizons the observed error exceeds the single-step tolerance. State the horizon with the tolerance, and for long horizons check the invariants rather than point values.
