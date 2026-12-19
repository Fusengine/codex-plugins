# Template: nonlinear minimization with multistart, gradient check and certificates (Bun + TypeScript)

Verified: 2026-12-17 | Sources: Himmelblau's function f(x, y) = (x^2 + y - 11)^2 + (x + y^2 - 7)^2, a standard test function with four minima of value 0 (https://en.wikipedia.org/wiki/Himmelblau%27s_function); no package. Bun 1.4.5.

Runtime: `bun run nonlinear.ts`, zero dependencies. Executed 2026-12-17 (output below).

What it proves: the analytic gradient equals a central finite-difference gradient (so the optimizer is minimizing the right function), multistart descent reaches all four known minima (the function value there is verified, not assumed), each reported minimum has a vanishing gradient and a positive-definite Hessian (second-order certificate of a local minimum), and a single start would have found only one of them (why multistart exists).

```ts
// nonlinear.ts: local minimization, multistart, first and second order certificates
const f = (x: number, y: number): number => (x * x + y - 11) ** 2 + (x + y * y - 7) ** 2;
const grad = (x: number, y: number): [number, number] => [
	4 * x * (x * x + y - 11) + 2 * (x + y * y - 7),
	2 * (x * x + y - 11) + 4 * y * (x + y * y - 7),
];
const hess = (x: number, y: number): [[number, number], [number, number]] => [
	[12 * x * x + 4 * y - 42, 4 * x + 4 * y],
	[4 * x + 4 * y, 12 * y * y + 4 * x - 26],
];

function rng(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// 1. The gradient must match a central finite difference
const h = 1e-6;
let worst = 0;
const r = rng(7);
for (let i = 0; i < 100; i++) {
	const x = r() * 10 - 5, y = r() * 10 - 5;
	const [gx, gy] = grad(x, y);
	const fx = (f(x + h, y) - f(x - h, y)) / (2 * h), fy = (f(x, y + h) - f(x, y - h)) / (2 * h);
	worst = Math.max(worst, Math.abs(gx - fx) / (1 + Math.abs(gx)), Math.abs(gy - fy) / (1 + Math.abs(gy)));
}
console.log(`gradient check: worst relative difference ${worst.toExponential(1)} over 100 points`);

// 2. Gradient descent with backtracking line search (Armijo)
function descend(x: number, y: number): [number, number] {
	for (let it = 0; it < 5000; it++) {
		const [gx, gy] = grad(x, y);
		const g2 = gx * gx + gy * gy;
		if (g2 < 1e-24) break;
		let t = 1;
		while (f(x - t * gx, y - t * gy) > f(x, y) - 1e-4 * t * g2 && t > 1e-16) t /= 2;
		x -= t * gx; y -= t * gy;
	}
	return [x, y];
}

// 3. Multistart from seeded random points in [-6, 6]^2; cluster the endpoints
const SEED = 20261217;
const rs = rng(SEED);
const found: [number, number][] = [];
for (let s = 0; s < 40; s++) {
	const [x, y] = descend(rs() * 12 - 6, rs() * 12 - 6);
	if (!found.some(([a, b]) => Math.hypot(a - x, b - y) < 1e-4)) found.push([x, y]);
}
const single = descend(0.5, 0.5);
console.log(`multistart (seed ${SEED}, 40 starts) found ${found.length} distinct minima; a single start at (0.5, 0.5) reaches (${single[0].toFixed(4)}, ${single[1].toFixed(4)})`);

// 4. Certificates: gradient ~ 0, Hessian positive definite, value ~ 0
let allCertified = true;
for (const [x, y] of found.sort((p, q) => q[0] - p[0])) {
	const [gx, gy] = grad(x, y);
	const H = hess(x, y);
	const posdef = H[0][0] > 0 && H[0][0] * H[1][1] - H[0][1] ** 2 > 0;
	const small = Math.hypot(gx, gy) < 1e-9 && f(x, y) < 1e-14;
	allCertified &&= posdef && small;
	console.log(`  (${x.toFixed(6)}, ${y.toFixed(6)}) f=${f(x, y).toExponential(1)} |grad|=${Math.hypot(gx, gy).toExponential(1)} posdef=${posdef}`);
}
const ok = worst < 1e-6 && found.length === 4 && allCertified;
console.log(ok ? "PASS" : "FAIL");
if (!ok) process.exit(1);
```

## Executed output (bun 1.4.5, 2026-12-17)

```text
gradient check: worst relative difference 1.9e-8 over 100 points
multistart (seed 20261217, 40 starts) found 4 distinct minima; a single start at (0.5, 0.5) reaches (3.0000, 2.0000)
  (3.584428, -1.848127) f=2.0e-27 |grad|=6.5e-13 posdef=true
  (3.000000, 2.000000) f=1.6e-27 |grad|=4.8e-13 posdef=true
  (-2.805118, 3.131313) f=3.2e-27 |grad|=7.2e-13 posdef=true
  (-3.779310, -3.283186) f=3.3e-28 |grad|=2.3e-13 posdef=true
PASS
```

## Notes

- A local minimum certificate is not a global one. Global claims need either a convex problem, an exhaustive or branch-and-bound search with bounds, or an explicit statement that only local minima were sought.
- The Hessian test (leading entries positive) is the 2x2 positive-definiteness check; use a Cholesky attempt for larger dimensions.
- Gradient descent is chosen for the proof pattern, not for speed: for production use a library routine and keep this script as the oracle.
