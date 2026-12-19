---
name: isolation-forest-ts
description: Own seeded isolation forest in Bun + TypeScript (Liu, Ting, Zhou 2008) with fast-check 5 property tests, a mutation negative control and a JSON export for the uv-tier scikit-learn differential
keywords: isolation forest, iForest, path length, c(n), property-based testing, fast-check, bun test
---

# Template: Isolation Forest (Bun + TypeScript)

Setup: `bun add --exact fast-check@5.0.0` in a scratch folder. Then `bun run iforest.ts` (demo) and `bun test iforest.test.ts` (properties). The npm `isolation-forest` package (0.0.9, last published 2021) is not used. This implementation is short, seeded and proven below. Concepts: [isolation-forest.md](../isolation-forest.md). The scikit-learn differential is in [uv-tier.md](../uv-tier.md) and is not verified here (uv absent).

```ts
// iforest.ts
// Isolation forest (Liu, Ting, Zhou 2008), seeded, no dependency. Demo: bun run iforest.ts
type Node = { size: number } | { feature: number; split: number; left: Node; right: Node };
export type Forest = { trees: Node[]; psi: number };

/** Seeded PRNG (mulberry32). */
export function mulberry32(seed: number): () => number {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = s;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** c(n): average path length of an unsuccessful BST search; same cases as scikit-learn `_average_path_length`. */
export function c(n: number): number {
	if (n <= 1) return 0;
	if (n === 2) return 1;
	return 2 * (Math.log(n - 1) + 0.5772156649015329) - (2 * (n - 1)) / n;
}

function grow(rows: number[][], depth: number, limit: number, rnd: () => number): Node {
	if (depth >= limit || rows.length <= 1) return { size: rows.length };
	const ranges = rows[0].map((_, f) => [Math.min(...rows.map((r) => r[f])), Math.max(...rows.map((r) => r[f]))]);
	const splittable = ranges.flatMap(([lo, hi], f) => (lo < hi ? [f] : []));
	if (splittable.length === 0) return { size: rows.length }; // identical rows: external node
	const feature = splittable[Math.floor(rnd() * splittable.length)]; // constant features never end a branch early
	const [lo, hi] = ranges[feature];
	const split = lo + rnd() * (hi - lo);
	const left = rows.filter((r) => r[feature] < split);
	const right = rows.filter((r) => r[feature] >= split);
	return { feature, split, left: grow(left, depth + 1, limit, rnd), right: grow(right, depth + 1, limit, rnd) };
}

/** Fit `trees` isolation trees on subsamples of `psi` rows (all rows when fewer), height limit ceil(log2 psi). */
export function fit(data: number[][], opts: { trees?: number; psi?: number; seed?: number } = {}): Forest {
	const { trees = 100, seed = 1 } = opts;
	const psi = Math.max(2, Math.min(opts.psi ?? 256, data.length));
	const rnd = mulberry32(seed);
	const limit = Math.ceil(Math.log2(psi));
	const forest: Node[] = [];
	for (let t = 0; t < trees; t++) {
		const idx = data.map((_, i) => i);
		for (let i = 0; i < psi; i++) {
			const j = i + Math.floor(rnd() * (idx.length - i)); // partial Fisher-Yates: sample without replacement
			[idx[i], idx[j]] = [idx[j], idx[i]];
		}
		forest.push(grow(idx.slice(0, psi).map((i) => data[i]), 0, limit, rnd));
	}
	return { trees: forest, psi };
}

function pathLength(x: number[], node: Node, depth: number): number {
	if ("size" in node) return depth + c(node.size);
	return pathLength(x, x[node.feature] < node.split ? node.left : node.right, depth + 1);
}

/** Anomaly score s = 2^(-E[h(x)] / c(psi)) in (0, 1]; near 1 = anomalous, well below 0.5 = normal. */
export function score(forest: Forest, x: number[]): number {
	const mean = forest.trees.reduce((s, t) => s + pathLength(x, t, 0), 0) / forest.trees.length;
	return 2 ** (-mean / c(forest.psi));
}

if (import.meta.main) {
	const rnd = mulberry32(42);
	const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
	const inliers = Array.from({ length: 300 }, () => [gauss(), gauss()]);
	const planted = Array.from({ length: 6 }, (_, k) => [6 * Math.cos(k), 6 * Math.sin(k)]); // radius 6, six directions
	const data = [...inliers, ...planted];
	const forest = fit(data, { trees: 100, psi: 256, seed: 1 });
	const ranked = data.map((x, i) => ({ i, s: score(forest, x) })).sort((a, b) => b.s - a.s);
	const top = ranked.slice(0, 6).filter((r) => r.i >= 300).length;
	console.log(`seed 42/1, n ${data.length}, trees 100, psi 256, c(256) = ${c(256).toFixed(4)}`);
	console.log(`planted outliers in the top 6: ${top}/6; top score ${ranked[0].s.toFixed(3)}, median score ${ranked[153].s.toFixed(3)}`);
	if (top < 5) throw new Error("isolation forest missed the planted outliers");
	await Bun.write("iforest-scores.json", JSON.stringify({ data, scores: data.map((x) => score(forest, x)) })); // for the uv-tier differential
	console.log("iforest: OK");
}
```

```ts
// iforest.test.ts
// Property tests of iforest.ts: bun test iforest.test.ts (fast-check 5, fixed seed)
import { expect, test } from "bun:test";
import * as fc from "fast-check";
import { c, fit, score } from "./iforest";

const SEED = 20261217;
const point = fc.tuple(fc.double({ min: -10, max: 10, noNaN: true }), fc.double({ min: -10, max: 10, noNaN: true }));
const cloud = fc.array(point, { minLength: 8, maxLength: 64 });

test("c(n) matches the closed form and its special cases", () => {
	expect(c(1)).toBe(0);
	expect(c(2)).toBe(1);
	expect(c(256)).toBeCloseTo(2 * (Math.log(255) + 0.5772156649015329) - (2 * 255) / 256, 12);
});

test("every score lies in (0, 1]", async () => {
	await fc.assert(
		fc.property(cloud, (rows) => {
			const forest = fit(rows, { trees: 50, seed: 3 });
			return rows.every((x) => {
				const s = score(forest, x);
				return s > 0 && s <= 1;
			});
		}),
		{ seed: SEED, numRuns: 100 },
	);
});

test("an isolated far point scores above every inlier", async () => {
	await fc.assert(
		fc.property(cloud, (rows) => {
			const far = [1e6, -1e6];
			const forest = fit([...rows, far], { trees: 100, seed: 5 });
			const worstInlier = Math.max(...rows.map((x) => score(forest, x)));
			return score(forest, far) > worstInlier;
		}),
		{ seed: SEED, numRuns: 100 },
	);
});

test("feature order does not change scores beyond Monte Carlo noise (1000 trees)", async () => {
	await fc.assert(
		fc.property(cloud, (rows) => {
			const swapped = rows.map(([a, b]) => [b, a]);
			const f1 = fit(rows, { trees: 1000, seed: 7 });
			const f2 = fit(swapped, { trees: 1000, seed: 7 });
			const gap = Math.max(...rows.map((x, i) => Math.abs(score(f1, x) - score(f2, swapped[i]))));
			return gap <= 0.03;
		}),
		{ seed: SEED, numRuns: 20 },
	);
});

test("negative control: a sign bug in the score is caught by the (0, 1] property", async () => {
	const broken = (rows: number[][], x: number[]) => 1 / score(fit(rows, { trees: 20, seed: 3 }), x); // 2^(+E[h]/c)
	const run = fc.assert(fc.property(cloud, (rows) => rows.every((x) => broken(rows, x) <= 1)), { seed: SEED, numRuns: 20 });
	await expect(run).rejects.toThrow();
});

test("same seed, same scores; another seed, other trees", () => {
	const rows = Array.from({ length: 40 }, (_, i) => [Math.sin(i), Math.cos(3 * i)]);
	const a = rows.map((x) => score(fit(rows, { seed: 11 }), x));
	expect(rows.map((x) => score(fit(rows, { seed: 11 }), x))).toEqual(a);
	expect(rows.map((x) => score(fit(rows, { seed: 12 }), x))).not.toEqual(a);
});
```

## Output (bun 1.4.5, fast-check 5.0.0, executed 2026-12-17)

```text
seed 42/1, n 306, trees 100, psi 256, c(256) = 10.2448
planted outliers in the top 6: 6/6; top score 0.796, median score 0.398
iforest: OK
 6 pass
 0 fail
```

Feature order is the only statistical property. Swapping the columns changes which trees are drawn, so the scores agree only up to Monte Carlo noise. The largest gap over the same 20 inputs measured 0.0163 against the 0.03 limit. A forest fitted on one feature order is therefore not bit-identical to a forest fitted on another: never compare runs by exact scores across column orders.
