---
name: heat-diffusion
description: 1D heat equation by explicit finite differences, checked against the analytic solution, convergence order and the stability limit
keywords: heat equation, diffusion, FTCS, finite difference, CFL, stability, analytic solution
---

# Template: 1D Heat Diffusion (Bun, no dependencies)

## Usage

Copy the block into `heat.ts` and run `bun heat.ts`. Solves `u_t = alpha * u_xx` on `[0, L]` with `u = 0` at both ends and `u(x, 0) = sin(pi x / L)`, whose exact solution is `exp(-alpha pi^2 t / L^2) sin(pi x / L)`. The script proves three things: the scheme matches the closed form, its error falls by about 4 when `dx` is halved (second order in space, with `dt` tied to `dx^2`), and it blows up when the stability number `r = alpha dt / dx^2` exceeds 0.5.

Executed 2026-12-17 on Bun 1.4.5, output under "Measured result".

---

## `heat.ts`

```ts
const alpha = 1e-4; // m^2/s (thermal diffusivity)
const L = 1; // m
const tEnd = 500; // s

/** Explicit step (FTCS). Returns the temperature field at tEnd and the number of steps. */
function solve(nx: number, r: number): { u: number[]; steps: number } {
	const dx = L / nx;
	const dt = (r * dx * dx) / alpha; // r = alpha dt / dx^2 must stay <= 0.5
	const steps = Math.round(tEnd / dt);
	let u = Array.from({ length: nx + 1 }, (_, i) => Math.sin((Math.PI * i * dx) / L));
	for (let n = 0; n < steps; n++) {
		const next = u.slice();
		for (let i = 1; i < nx; i++) next[i] = u[i] + r * (u[i - 1] - 2 * u[i] + u[i + 1]);
		u = next;
	}
	return { u, steps };
}

/** Max error against the analytic solution at the time actually reached. */
function maxError(nx: number, r: number): number {
	const { u, steps } = solve(nx, r);
	const dx = L / nx;
	const t = steps * ((r * dx * dx) / alpha);
	const decay = Math.exp((-alpha * Math.PI * Math.PI * t) / (L * L));
	return Math.max(...u.map((v, i) => Math.abs(v - decay * Math.sin((Math.PI * i * dx) / L))));
}

const e20 = maxError(20, 0.4);
const e40 = maxError(40, 0.4);
const order = Math.log2(e20 / e40);
console.log(`r = 0.4  nx = 20 error ${e20.toExponential(2)}, nx = 40 error ${e40.toExponential(2)}, order ${order.toFixed(2)}`);

const stable = Math.max(...solve(40, 0.5).u.map(Math.abs));
const unstable = Math.max(...solve(40, 0.6).u.map(Math.abs));
console.log(`max |u| at tEnd: r = 0.5 -> ${stable.toExponential(2)}, r = 0.6 -> ${unstable.toExponential(2)}`);

const ok = Math.abs(order - 2) < 0.3 && stable <= 1 && unstable > 1; // maximum principle: |u| can never exceed the initial maximum 1
console.log(ok ? "PASS" : "FAIL");
if (!ok) throw new Error("heat diffusion checks failed");
```

---

## Measured result

```text
r = 0.4  nx = 20 error 8.71e-4, nx = 40 error 2.17e-4, order 2.00
max |u| at tEnd: r = 0.5 -> 6.10e-1, r = 0.6 -> 2.89e+2
PASS
```

## Reading the numbers

- The decay of the single sine mode is the oracle: any bug in the stencil or the boundary shows up as an error that does not shrink with `dx`.
- `r <= 0.5` is the stability limit of the explicit scheme (a CFL-type condition): above it, round-off in the highest-frequency mode grows each step and the answer is garbage even though the code ran without error.
- For a stiff problem or a large `dt`, switch to an implicit scheme (Crank-Nicolson needs a tridiagonal solve: linear algebra belongs to `science-numerics`) and re-run the same analytic check.
