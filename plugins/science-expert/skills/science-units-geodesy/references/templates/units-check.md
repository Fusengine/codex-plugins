# Template: units and dimension check (Bun + TypeScript)

Verified: 2026-12-17 | Sources: https://registry.npmjs.org/js-quantities (1.9.0, 2026-12-03), https://github.com/gentooboontoo/js-quantities

Runtime: `bun add js-quantities@1.9.0`, then `bun run units.ts`. Executed 2026-12-17 on bun 1.4.5 (output below).

What it proves: conversions agree with exact definitions, an incompatible conversion is refused instead of returning a number, temperature offsets are handled, and a formula is checked by dimension with a small exponent-vector algebra (no library needed for that part).

```ts
// units.ts: carry units through a computation and check a formula by dimension
import Qty from "js-quantities";

// 1. Conversions against exact definitions (1 in = 0.0254 m; 1 mi = 1609.344 m; 1 kn = 1852/3600 m/s)
const exact: [string, string, string, number][] = [
	["12 in", "m", "inch", 0.3048],
	["1 mi", "m", "mile", 1609.344],
	["1 kn", "m/s", "knot", 1852 / 3600],
];
let ok = true;
for (const [from, to, label, want] of exact) {
	const got = Qty(from).to(to).scalar;
	const pass = Math.abs(got - want) <= 1e-12 * Math.abs(want);
	ok &&= pass;
	console.log(`${pass ? "PASS" : "FAIL"}  ${label}: ${from} = ${got} ${to} (exact ${want})`);
}

// 2. An incompatible conversion must throw, never return a number
let refused = false;
try { Qty("5 km").to("s"); } catch { refused = true; }
ok &&= refused;
console.log(`${refused ? "PASS" : "FAIL"}  km -> s refused`);

// 3. Temperature has an offset: use the temperature units, not a scale factor
const f = Qty("20 tempC").to("tempF").scalar;
const tempOk = Math.abs(f - 68) < 1e-9;
ok &&= tempOk;
console.log(`${tempOk ? "PASS" : "FAIL"}  20 degC = ${f} degF`);

// 4. Dimension algebra: exponents of [M, L, T] as a vector
type Dim = readonly [number, number, number];
const mul = (x: Dim, y: Dim): Dim => [x[0] + y[0], x[1] + y[1], x[2] + y[2]];
const pow = (x: Dim, n: number): Dim => [x[0] * n, x[1] * n, x[2] * n];
const L: Dim = [0, 1, 0], T: Dim = [0, 0, 1], M: Dim = [1, 0, 0];
const g = mul(L, pow(T, -2)); // acceleration
const sameDim = (x: Dim, y: Dim): boolean => x.every((e, i) => e === y[i]);

// Pendulum period T = 2 pi sqrt(L / g): sqrt halves the exponents of L/g
const period = pow(mul(L, pow(g, -1)), 0.5);
const periodOk = sameDim(period, T);
// Kinetic energy 1/2 m v^2 has the dimension of work F*d = (M L T^-2) * L
const energy = mul(M, pow(mul(L, pow(T, -1)), 2));
const work = mul(mul(M, g), L);
const energyOk = sameDim(energy, work);
// A wrong formula is caught: T = 2 pi sqrt(L * g) is not a time
const wrong = pow(mul(L, g), 0.5);
const wrongCaught = !sameDim(wrong, T);
for (const [name, pass] of [["pendulum period is a time", periodOk], ["kinetic energy = work", energyOk], ["sqrt(L*g) rejected as a time", wrongCaught]] as const) {
	ok &&= pass;
	console.log(`${pass ? "PASS" : "FAIL"}  ${name}`);
}
if (!ok) process.exit(1);
```

## Executed output (bun 1.4.5, 2026-12-17)

```text
PASS  inch: 12 in = 0.3048 m (exact 0.3048)
PASS  mile: 1 mi = 1609.344 m (exact 1609.344)
PASS  knot: 1 kn = 0.5144444444444445 m/s (exact 0.5144444444444445)
PASS  km -> s refused
PASS  20 degC = 67.99999999999994 degF
PASS  pendulum period is a time
PASS  kinetic energy = work
PASS  sqrt(L*g) rejected as a time
```

## Notes

- `Qty(...).scalar` strips the unit: do it once, at the boundary, never mid-computation.
- The dimension vector covers mass, length, time only; extend the tuple (temperature, current, amount, luminous intensity) when the formula needs it.
- Uncertainty is not tracked here; see `../../../science-compute-verify` for interval bounds.
