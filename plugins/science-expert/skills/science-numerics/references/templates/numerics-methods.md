---
name: numerics-methods
description: Dependency-free bisection, Newton, adaptive Simpson and RK4, each proven against a known answer, with a measured convergence order
keywords: bisection, newton, adaptive simpson, runge-kutta, convergence order
---

# Template: Roots, Quadrature and ODE with Proofs (Bun + TypeScript)

## Usage

Four small routines plus the checks that make them trustworthy: known roots and integrals, and an order-of-accuracy measurement for the integrator (halve the step, the error must drop by 2^p). Use them when no verified library is available on the runtime, or as the reference to test a library against. Stiff problems need an implicit method: see [ode-integration.md](../ode-integration.md).

---

## `numerics-methods.ts`

```ts
// numerics-methods.ts - run: bun run numerics-methods.ts
// Root finding, adaptive quadrature and an ODE integrator, each proven against a known answer
// and, for the integrator, by measuring its convergence order.

/** Bisection: needs a sign change, always converges, halves the bracket each step. */
export function bisect(f: (x: number) => number, lo: number, hi: number, tol = 1e-12): { root: number; steps: number } {
  if (f(lo) * f(hi) > 0) throw new Error("no sign change on the bracket");
  let steps = 0;
  while (hi - lo > tol) {
    const mid = (lo + hi) / 2;
    if (f(lo) * f(mid) <= 0) hi = mid;
    else lo = mid;
    steps++;
  }
  return { root: (lo + hi) / 2, steps };
}

/** Newton with a step cap; fails loudly instead of returning a non-root. */
export function newton(f: (x: number) => number, df: (x: number) => number, x0: number, tol = 1e-14): { root: number; steps: number } {
  let x = x0;
  for (let steps = 1; steps <= 50; steps++) {
    const dx = f(x) / df(x);
    x -= dx;
    if (Math.abs(dx) <= tol * Math.max(1, Math.abs(x))) return { root: x, steps };
  }
  throw new Error("newton did not converge in 50 steps");
}

/** Adaptive Simpson with the 15-factor error estimate; returns value and number of function calls. */
export function adaptiveSimpson(f: (x: number) => number, a: number, b: number, tol = 1e-10): { value: number; calls: number } {
  let calls = 0;
  const ev = (x: number): number => (calls++, f(x));
  const simpson = (fa: number, fm: number, fb: number, l: number, r: number): number => ((r - l) / 6) * (fa + 4 * fm + fb);
  const rec = (l: number, r: number, fl: number, fm: number, fr: number, whole: number, eps: number, depth: number): number => {
    const m = (l + r) / 2;
    const flm = ev((l + m) / 2);
    const fmr = ev((m + r) / 2);
    const left = simpson(fl, flm, fm, l, m);
    const right = simpson(fm, fmr, fr, m, r);
    const delta = left + right - whole;
    if (depth <= 0 || Math.abs(delta) <= 15 * eps) return left + right + delta / 15;
    return rec(l, m, fl, flm, fm, left, eps / 2, depth - 1) + rec(m, r, fm, fmr, fr, right, eps / 2, depth - 1);
  };
  const fa = ev(a);
  const fb = ev(b);
  const fm = ev((a + b) / 2);
  return { value: rec(a, b, fa, fm, fb, simpson(fa, fm, fb, a, b), tol, 40), calls };
}

/** Classical fourth-order Runge-Kutta with a fixed step, for y' = f(t, y). */
export function rk4(f: (t: number, y: number) => number, y0: number, t0: number, t1: number, n: number): number {
  const h = (t1 - t0) / n;
  let y = y0;
  for (let i = 0; i < n; i++) {
    const t = t0 + i * h;
    const k1 = f(t, y);
    const k2 = f(t + h / 2, y + (h / 2) * k1);
    const k3 = f(t + h / 2, y + (h / 2) * k2);
    const k4 = f(t + h, y + h * k3);
    y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return y;
}

// 1. Roots: x^2 - 2 = 0 has the root sqrt(2).
const b = bisect((x) => x * x - 2, 0, 2);
const n = newton((x) => x * x - 2, (x) => 2 * x, 1);
console.log(`bisection ${b.root} in ${b.steps} steps; newton ${n.root} in ${n.steps} steps; sqrt(2) = ${Math.SQRT2}`);
if (Math.abs(b.root - Math.SQRT2) > 1e-11 || Math.abs(n.root - Math.SQRT2) > 1e-15) throw new Error("root check failed");

// 2. Quadrature: the integral of sin over [0, pi] is exactly 2.
const q = adaptiveSimpson(Math.sin, 0, Math.PI);
console.log(`adaptive simpson ${q.value} with ${q.calls} calls; exact 2`);
if (Math.abs(q.value - 2) > 1e-10) throw new Error("quadrature check failed");

// 3. ODE: y' = -y, y(0) = 1 has the solution exp(-t). Halving h must cut the error by 2^p with p = 4.
const exact = Math.exp(-1);
const errors = [10, 20, 40, 80].map((steps) => Math.abs(rk4((_, y) => -y, 1, 0, 1, steps) - exact));
const orders = errors.slice(1).map((e, i) => Math.log2(errors[i] / e));
console.log("rk4 errors", errors.map((e) => e.toExponential(2)).join(" "), "observed orders", orders.map((o) => o.toFixed(2)).join(" "));
if (!orders.every((o) => Math.abs(o - 4) < 0.15)) throw new Error("rk4 is not fourth order");
console.log("numerics-methods: OK");
```

---

## Output (Bun 1.4.5, executed 2026-12-17)

```text
bisection 1.414213562372879 in 41 steps; newton 1.414213562373095 in 6 steps; sqrt(2) = 1.4142135623730951
adaptive simpson 1.9999999999999991 with 473 calls; exact 2
rk4 errors 3.33e-7 2.00e-8 1.22e-9 7.56e-11 observed orders 4.06 4.03 4.02
numerics-methods: OK
```

Newton takes 6 steps where bisection takes 41; the observed RK4 orders are 4.06, 4.03, 4.02, which is the fourth order the method claims. An observed order far from the claimed one means a bug or a non-smooth problem.
