---
name: constants-provenance
description: Taking physical constants from the official CODATA listing at NIST, recording value, uncertainty, edition and retrieval date, and deriving other constants exactly
when-to-use: A constant (c, h, k, N_A, e, G, R...) enters a formula, a unit conversion or a document
keywords: CODATA 2022, NIST, exact constants, 2019 SI, standard uncertainty, Faraday constant, molar gas constant, Newtonian constant of gravitation
priority: high
related: provenance-format.md, exact-arithmetic.md, interval-bounds.md
---

# Constants and their provenance

**Load when:** any physical constant appears in a computation or a deliverable.

Verified: 2026-12-17 | Sources: https://physics.nist.gov/cuu/Constants/ (NIST CODATA index), https://physics.nist.gov/cuu/Constants/Table/allascii.txt (complete listing, headed "2022 CODATA adjustment", read 2026-12-17).

---

## Rules

1. Take the value from the NIST listing, never from memory or a search snippet. The listing gives value, standard uncertainty and unit; `(exact)` marks values fixed by definition.
2. Record, next to the value: uncertainty (or `exact`), unit, the CODATA edition named in the listing header, the URL and the retrieval date.
3. Since the 2019 SI redefinition seven constants are exact: the caesium hyperfine frequency (9 192 631 770 Hz), `c` (299 792 458 m/s), `h` (6.626 070 15e-34 J Hz^-1), `e` (1.602 176 634e-19 C), `k` (1.380 649e-23 J/K), `N_A` (6.022 140 76e23 mol^-1) and the luminous efficacy `K_cd` (683 lm/W), as the 2022 listing shows. Values derived from exact constants only (Faraday constant, molar gas constant, Stefan-Boltzmann) are exact too; compute them with decimals, never with floats.
4. A measured constant (for example the Newtonian constant of gravitation, 6.674 30e-11 with standard uncertainty 0.000 15e-11 m^3 kg^-1 s^-2 in the 2022 listing) carries its uncertainty into the result: compute with the interval from `interval-bounds.md`, or state the relative uncertainty with the answer.
5. Never copy a constant from a different edition without saying so. When a newer adjustment than the one read exists, say which one was used.

## Record shape

```ts
// constants.ts
import { strict as assert } from "node:assert";
import Decimal from "decimal.js";

Decimal.set({ precision: 50, rounding: Decimal.ROUND_HALF_EVEN });

/** One constant with the data a reader needs to trust it. */
interface Constant {
  name: string;
  value: Decimal;
  /** Standard uncertainty in the unit of `value`, or null when the listing says (exact). */
  uncertainty: Decimal | null;
  unit: string;
  edition: string;
  source: string;
  retrieved: string;
}

const LISTING = "https://physics.nist.gov/cuu/Constants/Table/allascii.txt";
const make = (name: string, value: string, uncertainty: string | null, unit: string): Constant => ({
  name,
  value: new Decimal(value),
  uncertainty: uncertainty === null ? null : new Decimal(uncertainty),
  unit,
  edition: "2022 CODATA adjustment",
  source: LISTING,
  retrieved: "2026-12-17",
});

const kB = make("Boltzmann constant", "1.380649e-23", null, "J K^-1");
const nA = make("Avogadro constant", "6.02214076e23", null, "mol^-1");
const G = make("Newtonian constant of gravitation", "6.67430e-11", "0.00015e-11", "m^3 kg^-1 s^-2");

// Exact derived constant: R = k * N_A, listed by NIST as 8.314 462 618... J mol^-1 K^-1 (exact).
const R = kB.value.times(nA.value);
assert.ok(R.toFixed(9) === "8.314462618", "molar gas constant disagrees with the listing");

// Measured constant: relative standard uncertainty = u / value (computed here, about 2.2e-5).
const relative = G.uncertainty!.div(G.value);
assert.ok(relative.gt("2.2e-5") && relative.lt("2.3e-5"));

console.log(`R = ${R.toString()} J mol^-1 K^-1 (exact; ${R.toFixed(9)} matches the listing)`);
console.log(`G = ${G.value} +/- ${G.uncertainty} ${G.unit}, relative ${relative.toSignificantDigits(2)} (${G.edition}, ${G.retrieved})`);
```

## When the listing does not have it

Derived or compound constants that are not listed (for example a ratio chosen by the user) are computed from listed ones and labelled `derived`, with the formula and the inputs' provenance. A value that appears only in a non-NIST source is cited with its URL and date and marked `secondary`; prefer the primary source (SI Brochure at https://www.bipm.org/en/publications/si-brochure for the definitions) when the figure matters.
