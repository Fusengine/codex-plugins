---
name: compute-script-ts
description: Complete Bun + TypeScript script that computes figures exactly, cross-checks each one by a second route, and prints one provenance line per figure
keywords: bun, typescript, decimal.js, bigint, provenance, exact arithmetic, cross-check
---

# Template: compute script on Bun + TypeScript

## Usage

Tier 1 of the runtime order (`runtime-detection.md`). The script holds three figures: a float-versus-decimal sum, a compound-growth amount with an exact `bigint` cross-check, and a constant derived from CODATA values. Every figure is asserted against a second route before it is printed, so a wrong figure stops the script instead of reaching the answer. The data are invented (a fictional savings plan); replace them with your own inputs.

Run in a scratch folder, never in the repository:

```bash
mkdir -p scratch/compute && cd scratch/compute
bun add --exact decimal.js@10.6.0      # writes package.json and bun.lock
bun run compute.ts
```

Verified: 2026-12-17 | Sources: https://mikemcl.github.io/decimal.js/ (constructor, `toDecimalPlaces`, rounding modes), https://bun.com/docs/pm/cli/add (`--exact`), https://physics.nist.gov/cuu/Constants/Table/allascii.txt (CODATA 2022 values).

---

## `compute.ts`

```ts
// compute.ts
import { strict as assert } from "node:assert";
import Decimal from "decimal.js";

/** One traced figure: the value and where it came from. */
interface Figure {
  label: string;
  value: string;
  /** Official URL, or "spec" when the figure follows from the stated inputs alone. */
  source: string;
}

const COMMAND = "bun run compute.ts";
const RUNTIME = `bun@${Bun.version}`;
const DATE = new Date().toISOString().slice(0, 10);

/** Format one provenance line: figure, runtime, command, source, date. */
function provenance(f: Figure): string {
  return [`${f.label} = ${f.value}`, RUNTIME, COMMAND, f.source, DATE].join(" — ");
}

Decimal.set({ precision: 50, rounding: Decimal.ROUND_HALF_EVEN });
const figures: Figure[] = [];

// Figure 1: binary floating point versus exact decimal.
const floatSum = 0.1 + 0.2;
const exactSum = new Decimal("0.1").plus("0.2");
assert.notEqual(floatSum, 0.3);
assert.ok(exactSum.equals("0.3"));
figures.push({ label: "0.1 + 0.2 (binary64)", value: String(floatSum), source: "spec" });
figures.push({ label: "0.1 + 0.2 (decimal)", value: exactSum.toString(), source: "spec" });

// Figure 2: 12500.00 grown at 3.75 % a year for 10 years, rounded to cents (half-even).
// Route A: decimal.js. Route B: exact rational with bigint (10375^10 / 10000^10).
const growthA = new Decimal("12500").times(new Decimal("1.0375").pow(10));
const num = 12500n * 10375n ** 10n;
const den = 10000n ** 10n;
const growthB = new Decimal(num.toString()).div(den.toString());
assert.ok(growthA.equals(growthB), "routes A and B disagree");
const cents = growthA.toDecimalPlaces(2, Decimal.ROUND_HALF_EVEN);
figures.push({ label: "12500.00 at 3.75 % over 10 years", value: cents.toFixed(2), source: "spec" });

// Figure 3: Faraday constant = N_A x e, both exact in the 2019 SI (CODATA 2022 listing).
const nA = new Decimal("6.02214076e23");
const e = new Decimal("1.602176634e-19");
const faraday = nA.times(e);
assert.ok(faraday.toDecimalPlaces(5).equals("96485.33212"));
figures.push({
  label: "Faraday constant (C/mol)",
  value: faraday.toString(),
  source: "https://physics.nist.gov/cuu/Constants/Table/allascii.txt (CODATA 2022)",
});

for (const f of figures) console.log(provenance(f));
```

---

## What the output proves

Each line is `figure — runtime@version — command — source — date`. The figure is only printed after the assertions pass; the cents amount was reached by two independent routes (decimal.js and an exact `bigint` fraction). Copy the lines into the report unchanged.
