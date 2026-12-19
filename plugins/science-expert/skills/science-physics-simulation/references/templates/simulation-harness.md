---
name: simulation-harness
description: Model + integrator + conservation test + convergence-order measurement, in dependency-free TypeScript run with Bun
keywords: harmonic oscillator, Euler, velocity Verlet, RK4, energy drift, convergence order, analytic solution
---

# Template: Simulation Harness (Bun, no dependencies)

## Usage

Copy the block into `sim.ts` and run `bun sim.ts`. It keeps the three parts of a simulation apart (model, integrator, observables) and proves each integrator two ways: its convergence order against the closed-form solution, and its energy drift over a long run. Replace `model` and `energy` to test another system; the harness stays the same.

Executed 2026-12-17 on Bun 1.4.5, output under "Measured result". Exit code is non-zero when a check fails.

---

## `sim.ts`

```ts
// Model: unit-mass harmonic oscillator, x'' = -w^2 x, state [x (m), v (m/s)], time in s.
type State = [number, number];
type Deriv = (s: State) => State;
type Step = (f: Deriv, s: State, dt: number) => State;

const w = 2 * Math.PI; // rad/s, period T = 1 s
const model: Deriv = ([x, v]) => [v, -w * w * x];
const energy = ([x, v]: State): number => 0.5 * v * v + 0.5 * w * w * x * x; // J per kg
const exact = (t: number, [x0, v0]: State): State => [
	x0 * Math.cos(w * t) + (v0 / w) * Math.sin(w * t),
	-x0 * w * Math.sin(w * t) + v0 * Math.cos(w * t),
];

const euler: Step = (f, s, dt) => {
	const d = f(s);
	return [s[0] + dt * d[0], s[1] + dt * d[1]];
};
const rk4: Step = (f, s, dt) => {
	const add = (a: State, b: State, k: number): State => [a[0] + k * b[0], a[1] + k * b[1]];
	const k1 = f(s);
	const k2 = f(add(s, k1, dt / 2));
	const k3 = f(add(s, k2, dt / 2));
	const k4 = f(add(s, k3, dt));
	return [
		s[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
		s[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
	];
};
const verlet: Step = (f, s, dt) => {
	const a0 = f(s)[1];
	const x = s[0] + s[1] * dt + 0.5 * a0 * dt * dt;
	const a1 = f([x, s[1]])[1];
	return [x, s[1] + 0.5 * (a0 + a1) * dt];
};

/** Integrate to tEnd; return the final state and the max relative energy deviation. */
function run(step: Step, s0: State, dt: number, tEnd: number): { s: State; maxDrift: number } {
	const n = Math.round(tEnd / dt);
	const e0 = energy(s0);
	let s = s0;
	let maxDrift = 0;
	for (let i = 0; i < n; i++) {
		s = step(model, s, dt);
		maxDrift = Math.max(maxDrift, Math.abs(energy(s) - e0) / e0);
	}
	return { s, maxDrift };
}

const s0: State = [1, 0];
const methods: Array<[string, Step, number]> = [["euler", euler, 1], ["verlet", verlet, 2], ["rk4", rk4, 4]];
let failed = false;
for (const [name, step, order] of methods) {
	// Convergence order: halve dt, the error at t = 1 s must shrink by about 2^order.
	const err = (dt: number): number => {
		const { s } = run(step, s0, dt, 1);
		const ex = exact(1, s0);
		return Math.hypot(s[0] - ex[0], s[1] - ex[1]);
	};
	const measured = Math.log2(err(0.01) / err(0.005));
	const { maxDrift } = run(step, s0, 0.01, 100); // 100 periods
	console.log(
		`${name.padEnd(7)} order expected ${order} measured ${measured.toFixed(2)}  max energy drift over 100 periods ${maxDrift.toExponential(2)}`,
	);
	if (Math.abs(measured - order) > 0.3) failed = true;
	if (name === "verlet" && maxDrift > 1e-2) failed = true; // symplectic: bounded, no secular growth
	if (name === "euler" && maxDrift < 1) failed = true; // explicit Euler gains energy: the harness must see it
}
console.log(failed ? "FAIL" : "PASS");
if (failed) throw new Error("simulation harness checks failed");
```

---

## Measured result

```text
euler   order expected 1 measured 1.11  max energy drift over 100 periods 1.29e+17
verlet  order expected 2 measured 2.00  max energy drift over 100 periods 9.87e-4
rk4     order expected 4 measured 4.00  max energy drift over 100 periods 8.54e-6
PASS
```

## Reading the numbers

- Euler is first order and its energy grows geometrically (here by a factor of 1e17 in 100 periods at dt = 0.01 s): never use it for oscillators or orbits.
- Verlet is second order and its energy error stays bounded (symplectic); it is the default for long conservative runs.
- RK4 is the most accurate per step but its energy still drifts slowly; use it for short runs or non-conservative systems.
- The thresholds (0.3 on the order, 1e-2 on the Verlet drift) are tolerances chosen for this dt; state yours the same way.
