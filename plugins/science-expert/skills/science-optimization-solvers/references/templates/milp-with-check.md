# Template: MILP with independent check, brute-force oracle and LP duality certificate (Bun + TypeScript)

Verified: 2026-12-17 | Sources: https://registry.npmjs.org/yalps (0.6.4, 2025-12-24, MIT), https://github.com/IanManske/YALPS (README and the package's `index.d.ts`: `solve`, statuses `optimal | infeasible | unbounded | timedout | cycled`, options `timeout`, `maxIterations`)

Runtime: `bun add yalps@0.6.4`, then `bun run milp.ts`. Executed 2026-12-17 on bun 1.4.5 (output below). YALPS targets small problems (hundreds of variables or constraints per its README); for anything larger use the uv tier ([../uv-tier.md](../uv-tier.md)) or report "not verified".

What it proves: the solver status is optimal, the returned point is re-checked against the original data (not through the solver's model), the objective equals the exhaustive optimum, the LP relaxation bound is at least the integer optimum, and strong duality holds on the relaxation (primal objective = dual objective, a certificate of optimality). It also shows an infeasible model being reported as such.

```ts
// milp.ts: formulate, solve, re-check independently, certify
import { solve, type Model } from "yalps";

// Invented workshop: four products, three shared resources (wood, labour, finishing)
const names = ["bench", "shelf", "table", "stool"];
const profit = [30, 22, 45, 12];
const A = [
	[4, 3, 6, 2], // wood per unit
	[3, 2, 4, 1], // labour hours per unit
	[1, 1, 2, 1], // finishing hours per unit
];
const b = [41, 31, 15];
const rows = ["wood", "labour", "finishing"];

function model(integer: boolean): Model {
	return {
		direction: "maximize",
		objective: "profit",
		constraints: Object.fromEntries(rows.map((r, i) => [r, { max: b[i] }])),
		variables: Object.fromEntries(names.map((n, j) => [n, {
			profit: profit[j], ...Object.fromEntries(rows.map((r, i) => [r, A[i][j]])),
		}])),
		integers: integer ? names : [],
	};
}

/** Independent feasibility and objective check from the raw data. */
function check(x: number[], integer: boolean): { feasible: boolean; value: number } {
	const eps = 1e-9;
	const feasible = x.every((v) => v >= -eps && (!integer || Math.abs(v - Math.round(v)) < eps)) &&
		A.every((row, i) => row.reduce((s, a, j) => s + a * x[j], 0) <= b[i] + eps);
	return { feasible, value: x.reduce((s, v, j) => s + v * profit[j], 0) };
}

function valuesOf(vars: [string, number][]): number[] {
	const m = new Map(vars);
	return names.map((n) => m.get(n) ?? 0);
}

// 1. Integer program
const ip = solve(model(true));
const xi = valuesOf(ip.variables);
const ci = check(xi, true);
console.log(`MILP status=${ip.status} objective=${ip.result} x=${JSON.stringify(xi)} independent check feasible=${ci.feasible} value=${ci.value}`);

// 2. Exhaustive oracle over 0..15 units per product (15 is the finishing limit)
let best = -Infinity;
const cnt = 16;
for (let i = 0; i < cnt; i++) for (let j = 0; j < cnt; j++) for (let k = 0; k < cnt; k++) for (let l = 0; l < cnt; l++) {
	const c = check([i, j, k, l], true);
	if (c.feasible && c.value > best) best = c.value;
}
console.log(`exhaustive optimum=${best} (${cnt ** 4} points)`);

// 3. LP relaxation and its dual: strong duality is the optimality certificate
const lp = solve(model(false));
const dual = solve({
	direction: "minimize",
	objective: "cost",
	constraints: Object.fromEntries(names.map((n, j) => [n, { min: profit[j] }])),
	variables: Object.fromEntries(rows.map((r, i) => [r, {
		cost: b[i], ...Object.fromEntries(names.map((n, j) => [n, A[i][j]])),
	}])),
});
console.log(`LP relaxation=${lp.result} dual=${dual.result} gap=${Math.abs(lp.result - dual.result).toExponential(1)}; integrality gap=${(lp.result - ip.result).toFixed(3)}`);

// 4. Infeasible model must be reported, not silently solved
const bad = solve({ direction: "maximize", objective: "profit",
	constraints: { cap: { max: 1 }, need: { min: 5 } },
	variables: { a: { profit: 1, cap: 1, need: 1 } } });
console.log(`infeasible model status=${bad.status}`);

const ok = ip.status === "optimal" && ci.feasible && Math.abs(ci.value - ip.result) < 1e-9 &&
	Math.abs(ip.result - best) < 1e-9 && lp.result >= ip.result - 1e-9 &&
	Math.abs(lp.result - dual.result) < 1e-6 && bad.status === "infeasible";
console.log(ok ? "PASS" : "FAIL");
if (!ok) process.exit(1);
```

## Executed output (bun 1.4.5, 2026-12-17)

```text
MILP status=optimal objective=307 x=[2,1,5,0] independent check feasible=true value=307
exhaustive optimum=307 (65536 points)
LP relaxation=307.5 dual=307.5 gap=0.0e+0; integrality gap=0.500
infeasible model status=infeasible
PASS
```

## Notes

- Never trust `result` alone: a time-limited run returns status `timedout` with the best point found so far, which is not proven optimal. Accept only `optimal`, and report any other status as is.
- Variables with value 0 are omitted from `variables` by default (the `valuesOf` helper fills them in).
- The dual constraints are written from the primal data by transposition: when you change the primal, regenerate the dual rather than editing it.
