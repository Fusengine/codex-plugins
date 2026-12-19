# Template: shortest paths proven against an independent oracle (Bun + TypeScript)

Verified: 2026-12-17 | Sources: textbook algorithms (Dijkstra with a binary heap, Bellman-Ford); no package, no network. Bun 1.4.5.

Runtime: `bun run dijkstra-oracle.ts`, zero dependencies. Executed 2026-12-17 (output below).

What it proves: Dijkstra (own binary heap) equals Bellman-Ford (independent algorithm) on 3000 seeded random graphs; the oracle detects the known failure of Dijkstra on negative edges (negative control, so the oracle is shown to be able to fail); the measured running time grows near-linearly on sparse graphs, matching O((V + E) log V) rather than quadratic.

```ts
// dijkstra-oracle.ts: reference algorithm + independent oracle + scaling check
type Edge = { to: number; w: number };
type Graph = Edge[][];

/** Deterministic PRNG (mulberry32): the seed is reported so any failure replays. */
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

/** Binary min-heap of [priority, node]. */
class MinHeap {
	private a: [number, number][] = [];
	get size(): number { return this.a.length; }
	push(p: number, v: number): void {
		const a = this.a;
		a.push([p, v]);
		let i = a.length - 1;
		while (i > 0) {
			const parent = (i - 1) >> 1;
			if (a[parent][0] <= a[i][0]) break;
			[a[parent], a[i]] = [a[i], a[parent]];
			i = parent;
		}
	}
	pop(): [number, number] {
		const a = this.a;
		const top = a[0];
		const last = a.pop() as [number, number];
		if (a.length > 0) {
			a[0] = last;
			let i = 0;
			for (;;) {
				const l = 2 * i + 1, r = l + 1;
				let m = i;
				if (l < a.length && a[l][0] < a[m][0]) m = l;
				if (r < a.length && a[r][0] < a[m][0]) m = r;
				if (m === i) break;
				[a[m], a[i]] = [a[i], a[m]];
				i = m;
			}
		}
		return top;
	}
}

/** Dijkstra, O((V + E) log V). Correct only for non-negative weights. */
function dijkstra(g: Graph, src: number): number[] {
	const dist = new Array<number>(g.length).fill(Infinity);
	dist[src] = 0;
	const settled = new Array<boolean>(g.length).fill(false);
	const h = new MinHeap();
	h.push(0, src);
	while (h.size > 0) {
		const [d, u] = h.pop();
		if (settled[u]) continue; // stale entry: u was finalized with a smaller key
		settled[u] = true; // the greedy step: valid only if no edge weight is negative
		for (const { to, w } of g[u]) {
			if (d + w < dist[to]) { dist[to] = d + w; h.push(d + w, to); }
		}
	}
	return dist;
}

/** Bellman-Ford, O(V E): the independent oracle; handles negative edges. */
function bellmanFord(g: Graph, src: number): number[] {
	const dist = new Array<number>(g.length).fill(Infinity);
	dist[src] = 0;
	for (let i = 0; i < g.length - 1; i++) {
		let changed = false;
		for (let u = 0; u < g.length; u++) {
			if (dist[u] === Infinity) continue;
			for (const { to, w } of g[u]) if (dist[u] + w < dist[to]) { dist[to] = dist[u] + w; changed = true; }
		}
		if (!changed) break;
	}
	return dist;
}

/** After V-1 rounds an edge that still relaxes from a reached node proves a reachable negative cycle. */
function hasNegativeCycle(g: Graph, dist: number[]): boolean {
	return g.some((es, u) => dist[u] !== Infinity && es.some((e) => dist[u] + e.w < dist[e.to]));
}

function randomGraph(r: () => number, n: number, m: number, wLo: number, wHi: number): Graph {
	const g: Graph = Array.from({ length: n }, () => []);
	for (let i = 0; i < m; i++) {
		g[Math.floor(r() * n)].push({ to: Math.floor(r() * n), w: Math.round(wLo + r() * (wHi - wLo)) });
	}
	return g;
}

const SEED = 20261217;
const same = (x: number[], y: number[]) => x.length === y.length && x.every((v, i) => v === y[i]);

// 1. Differential test on small graphs: integer weights, so equality is exact
const r = rng(SEED);
let mismatches = 0;
const TRIALS = 3000;
for (let t = 0; t < TRIALS; t++) {
	const n = 1 + Math.floor(r() * 12);
	const g = randomGraph(r, n, Math.floor(r() * 3 * n), 0, 20);
	if (!same(dijkstra(g, 0), bellmanFord(g, 0))) mismatches++;
}
console.log(`differential: ${TRIALS} graphs, seed ${SEED}, mismatches ${mismatches}`);

// 2. Negative control: with negative edges the oracle must expose Dijkstra
const r2 = rng(SEED + 1);
let exposed = 0;
for (let t = 0; t < 3000; t++) {
	const n = 2 + Math.floor(r2() * 8);
	const g = randomGraph(r2, n, 2 * n, -5, 10);
	const bf = bellmanFord(g, 0);
	if (hasNegativeCycle(g, bf)) continue; // distances are undefined there: not a fair case
	if (!same(dijkstra(g, 0), bf)) exposed++;
}
console.log(`negative control: oracle exposed Dijkstra on ${exposed} graphs with negative edges`);

// 3. Scaling: time on sparse graphs (E = 4V); fit log(time) = k log(V) + c
const sizes = [20000, 40000, 80000, 160000, 320000];
const times: number[] = [];
for (const n of sizes) {
	const g = randomGraph(rng(SEED + n), n, 4 * n, 1, 100);
	dijkstra(g, 0); // warm-up
	const runs: number[] = [];
	for (let k = 0; k < 5; k++) { const t0 = performance.now(); dijkstra(g, 0); runs.push(performance.now() - t0); }
	runs.sort((a, b) => a - b);
	times.push(runs[2]);
}
const xs = sizes.map(Math.log), ys = times.map(Math.log);
const mx = xs.reduce((s, v) => s + v, 0) / xs.length, my = ys.reduce((s, v) => s + v, 0) / ys.length;
const slope = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
console.log(`scaling: median ms ${times.map((t) => t.toFixed(1)).join(", ")}; fitted exponent ${slope.toFixed(2)}`);

const ok = mismatches === 0 && exposed > 0 && slope < 1.6;
console.log(ok ? "PASS" : "FAIL");
if (!ok) process.exit(1);
```

## Executed output (bun 1.4.5, 2026-12-17)

```text
differential: 3000 graphs, seed 20261217, mismatches 0
negative control: oracle exposed Dijkstra on 14 graphs with negative edges
scaling: median ms 19.8, 28.3, 81.7, 264.6, 432.8; fitted exponent 1.21
PASS
```

## Notes

- The exponent is a measurement on one machine; it supports the claimed bound (near 1 for O(E log V) at fixed E/V) and would reveal a quadratic mistake (exponent near 2). Report machine and runtime with it.
- Integer weights keep the comparison exact. With float weights compare under a tolerance (`science-differential-testing`).
- Python variant with `heapq` and `graphlib`: [graph-oracle-py.md](graph-oracle-py.md).
