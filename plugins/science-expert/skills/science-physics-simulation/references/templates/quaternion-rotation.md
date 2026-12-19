---
name: quaternion-rotation
description: Unit quaternions in TypeScript (axis-angle, multiply, rotate, matrix, slerp) proven against rotation matrices
keywords: quaternion, rotation matrix, axis-angle, slerp, renormalization, Hamilton convention
---

# Template: Quaternion Rotation Kit (Bun, no dependencies)

## Usage

Copy the block into `quat.ts` and run `bun quat.ts`. Convention stated once: Hamilton, `[w, x, y, z]`, right-handed frame, active rotation `v' = q v q*`, and `mul(a, b)` applies `b` first then `a` (same order as `R_a * R_b`). The checks compare every quaternion operation with an independent rotation-matrix computation on seeded random inputs, so a convention slip shows up as a failure. For production geometry code, `gl-matrix` 3.4.4 and `quaternion` 2.2.0 exist on npm (registry read 2026-12-17); this kit has no dependency and is small enough to prove.

Executed 2026-12-17 on Bun 1.4.5, output under "Measured result".

---

## `quat.ts`

```ts
type Q = [number, number, number, number]; // [w, x, y, z]
type V = [number, number, number];
type M = number[][]; // 3x3, row-major

const mul = (a: Q, b: Q): Q => [
	a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
	a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
	a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
	a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
];
const conj = (q: Q): Q => [q[0], -q[1], -q[2], -q[3]];
const norm = (q: Q): number => Math.hypot(q[0], q[1], q[2], q[3]);
const normalize = (q: Q): Q => q.map((c) => c / norm(q)) as Q;
const fromAxisAngle = (axis: V, angle: number): Q => {
	const n = Math.hypot(...axis);
	const s = Math.sin(angle / 2) / n;
	return [Math.cos(angle / 2), axis[0] * s, axis[1] * s, axis[2] * s];
};
const rotate = (q: Q, v: V): V => {
	const r = mul(mul(q, [0, v[0], v[1], v[2]]), conj(q));
	return [r[1], r[2], r[3]];
};
const toMatrix = ([w, x, y, z]: Q): M => [
	[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
	[2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
	[2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
];
/** Rodrigues formula, independent of the quaternion code. */
const rodrigues = (axis: V, angle: number): M => {
	const n = Math.hypot(...axis);
	const [x, y, z] = axis.map((c) => c / n);
	const c = Math.cos(angle);
	const s = Math.sin(angle);
	const t = 1 - c;
	return [
		[t * x * x + c, t * x * y - s * z, t * x * z + s * y],
		[t * x * y + s * z, t * y * y + c, t * y * z - s * x],
		[t * x * z - s * y, t * y * z + s * x, t * z * z + c],
	];
};
const matMul = (a: M, b: M): M => a.map((row) => [0, 1, 2].map((j) => row.reduce((sum, v, k) => sum + v * b[k][j], 0)));
const matVec = (m: M, v: V): V => m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]) as V;
const slerp = (a: Q, b: Q, t: number): Q => {
	let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
	const bb: Q = d < 0 ? (b.map((c) => -c) as Q) : b; // shortest arc: q and -q are the same rotation
	d = Math.abs(d);
	const th = Math.acos(Math.min(1, d));
	if (th < 1e-9) return a;
	const sa = Math.sin((1 - t) * th) / Math.sin(th);
	const sb = Math.sin(t * th) / Math.sin(th);
	return [0, 1, 2, 3].map((i) => sa * a[i] + sb * bb[i]) as Q;
};

// Seeded PRNG (mulberry32): a failing case is reproducible.
let seed = 12345;
const rnd = (): number => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rv = (): V => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1];
const maxDiff = (a: number[], b: number[]): number => Math.max(...a.map((x, i) => Math.abs(x - b[i])));

let worstRotate = 0;
let worstCompose = 0;
let worstMatrix = 0;
for (let i = 0; i < 1000; i++) {
	const [a1, a2, v] = [rv(), rv(), rv()];
	const [t1, t2] = [rnd() * 2 * Math.PI, rnd() * 2 * Math.PI];
	const [q1, q2] = [fromAxisAngle(a1, t1), fromAxisAngle(a2, t2)];
	const [r1, r2] = [rodrigues(a1, t1), rodrigues(a2, t2)];
	worstRotate = Math.max(worstRotate, maxDiff(rotate(q1, v), matVec(r1, v)));
	worstCompose = Math.max(worstCompose, maxDiff(rotate(mul(q2, q1), v), matVec(matMul(r2, r1), v)));
	worstMatrix = Math.max(worstMatrix, maxDiff(toMatrix(q1).flat(), r1.flat()));
}

// Known answer: 90 degrees about z maps x to y.
const known = rotate(fromAxisAngle([0, 0, 1], Math.PI / 2), [1, 0, 0]);
// Slerp: halfway between identity and 90 degrees about z is 45 degrees about z.
const half = slerp([1, 0, 0, 0], fromAxisAngle([0, 0, 1], Math.PI / 2), 0.5);
const slerpErr = maxDiff(half, fromAxisAngle([0, 0, 1], Math.PI / 4));
// Drift: compose a tiny rotation 1e6 times; the norm leaves 1 until renormalized.
const step = fromAxisAngle([1, 2, 3], 1e-3);
let acc: Q = [1, 0, 0, 0];
for (let i = 0; i < 1e6; i++) acc = mul(step, acc);
const driftRaw = Math.abs(norm(acc) - 1);
const driftFixed = Math.abs(norm(normalize(acc)) - 1);

console.log(`rotate vs matrix       max diff ${worstRotate.toExponential(2)}`);
console.log(`compose vs R2*R1       max diff ${worstCompose.toExponential(2)}`);
console.log(`toMatrix vs Rodrigues  max diff ${worstMatrix.toExponential(2)}`);
console.log(`90 deg about z, x -> [${known.map((c) => c.toFixed(3)).join(", ")}]`);
console.log(`slerp midpoint error   ${slerpErr.toExponential(2)}`);
console.log(`norm error after 1e6 compositions: raw ${driftRaw.toExponential(2)}, renormalized ${driftFixed.toExponential(2)}`);
const ok = Math.max(worstRotate, worstCompose, worstMatrix, slerpErr) < 1e-12 && maxDiff(known, [0, 1, 0]) < 1e-12 && driftFixed < 1e-15;
console.log(ok ? "PASS" : "FAIL");
if (!ok) throw new Error("quaternion checks failed");
```

---

## Measured result

```text
rotate vs matrix       max diff 8.88e-16
compose vs R2*R1       max diff 1.33e-15
toMatrix vs Rodrigues  max diff 8.88e-16
90 deg about z, x -> [0.000, 1.000, 0.000]
slerp midpoint error   1.11e-16
norm error after 1e6 compositions: raw 4.28e-11, renormalized 0.00e+0
PASS
```

## Reading the numbers

- Agreement at about 1e-15 (machine precision) means the quaternion code and the independent Rodrigues matrices describe the same rotations, composition order included.
- The norm drifts under repeated products: renormalize after every integration step or every N compositions, and test the norm as an invariant.
- `q` and `-q` are one rotation: `slerp` flips the sign to take the shortest arc, so compare rotations with `abs(dot) ~ 1`, never component by component.
