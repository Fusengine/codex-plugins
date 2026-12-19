---
name: differential-harness
description: Complete differential harness - a TypeScript reference, a production candidate in another language driven over JSON lines, property-based comparison with fast-check on Bun, and a mismatch report with the seed
keywords: differential testing, bun:test, fast-check, JSON lines, Bun.spawn, reference implementation, largest remainder, seed, negative control
---

# Template: differential harness (Bun, fast-check, subprocess over JSON lines)

## Usage

The example is an invented one: split an amount in cents between weighted parties without losing a cent (largest-remainder rule, ties to the lower index). The reference is TypeScript with `bigint`; the "production" candidate is a Python standard-library program written in a different style (`Fraction`), so the two share no code. The harness generates cases with a recorded seed, sends the whole batch to the production program in one subprocess call, compares every answer with the reference, and checks the invariants on both.

Run in a scratch folder with the three files side by side:

```bash
bun add --exact fast-check@5.0.0
bun test                   # 2000 generated cases + edge cases, seed 20261217
SEED=7 RUNS=500 bun test   # another seed, reported in any mismatch
PROD_BUG=1 bun test        # negative control: a planted tie-break bug must FAIL the run
```

A harness that cannot fail proves nothing: run the negative control every time the harness changes.

Verified: 2026-12-17 | Sources: https://bun.com/docs/test (`bun:test`), https://bun.com/docs/runtime/child-process (`Bun.spawn`, `stdin`, `stdout`), https://fast-check.dev/docs/reference/runners/ (`assert`, `sample`), https://fast-check.dev/docs/api/interfaces/Parameters/ (`seed`, `numRuns`).

---

## `reference.ts`

```ts
// reference.ts
/**
 * Split `total` cents between `weights` (largest remainder, ties to the lower index).
 * Spec: parts sum to total; each part is floor or ceil of its exact share.
 */
export function allocate(total: bigint, weights: bigint[]): bigint[] {
  const sum = weights.reduce((acc, w) => acc + w, 0n);
  if (total < 0n || sum <= 0n || weights.some((w) => w < 0n)) throw new RangeError("invalid input");
  const items = weights.map((w, index) => ({ index, base: (total * w) / sum, rest: (total * w) % sum }));
  let left = total - items.reduce((acc, it) => acc + it.base, 0n);
  const order = [...items].sort((a, b) => (a.rest === b.rest ? a.index - b.index : a.rest > b.rest ? -1 : 1));
  for (const item of order) {
    if (left === 0n) break;
    item.base += 1n;
    left -= 1n;
  }
  return items.map((it) => it.base);
}
```

## `production.py`

```python
# production.py
"""Production candidate: different language and style (Fraction) from the reference."""
import json
import os
import sys
from fractions import Fraction
from typing import List

BUG = os.environ.get("PROD_BUG") == "1"  # planted defect for the negative control


def allocate(total: int, weights: List[int]) -> List[int]:
    """Largest-remainder split of `total` between `weights`, ties to the lower index."""
    if total < 0 or sum(weights) <= 0 or any(w < 0 for w in weights):
        raise ValueError("invalid input")
    ideal = [Fraction(total * w, sum(weights)) for w in weights]
    parts = [int(x) for x in ideal]
    tie = -1 if BUG else 1
    order = sorted(range(len(weights)), key=lambda i: (-(ideal[i] - parts[i]), tie * i))
    for i in order[: total - sum(parts)]:
        parts[i] += 1
    return parts


def main() -> None:
    """Read one JSON case per line, write one JSON answer per line."""
    for line in sys.stdin:
        case = json.loads(line)
        try:
            parts = allocate(int(case["total"]), [int(w) for w in case["weights"]])
            print(json.dumps({"parts": [str(p) for p in parts]}))
        except ValueError:
            print(json.dumps({"error": "invalid input"}))


if __name__ == "__main__":
    main()
```

## `diff.test.ts`

```ts
// diff.test.ts
import { expect, test } from "bun:test";
import * as fc from "fast-check";
import { allocate } from "./reference";

interface Case {
  total: bigint;
  weights: bigint[];
}

const SEED = Number(process.env.SEED ?? 20261217);
const RUNS = Number(process.env.RUNS ?? 2000);

const caseArb: fc.Arbitrary<Case> = fc.record({
  total: fc.oneof(fc.constant(0n), fc.bigInt({ min: 0n, max: 100n }), fc.bigInt({ min: 0n, max: 10n ** 18n })),
  weights: fc
    .array(fc.bigInt({ min: 0n, max: 1000n }), { minLength: 1, maxLength: 12 })
    .filter((ws) => ws.some((w) => w > 0n)),
});

/** Edge cases the generator may take long to hit: zero, ties, one party, zero weights, huge. */
const EDGES: Case[] = [
  { total: 0n, weights: [1n] },
  { total: 1n, weights: [1n, 1n, 1n] },
  { total: 100n, weights: [1n, 1n, 1n] },
  { total: 10n ** 18n, weights: [1n] },
  { total: 7n, weights: [0n, 5n, 0n, 5n] },
];

/** Spec invariants: exact sum, floor-or-ceil share, order follows weight. */
function invariants({ total, weights }: Case, parts: bigint[]): void {
  const sum = weights.reduce((acc, w) => acc + w, 0n);
  expect(parts.length).toBe(weights.length);
  expect(parts.reduce((acc, p) => acc + p, 0n)).toBe(total);
  weights.forEach((w, i) => {
    const part = parts[i] as bigint;
    const floor = (total * w) / sum;
    const exact = (total * w) % sum === 0n;
    expect(part === floor || (!exact && part === floor + 1n)).toBe(true);
    weights.forEach((v, j) => {
      if (w > v) expect(part >= (parts[j] as bigint)).toBe(true);
    });
  });
}

/** One subprocess for the whole batch: JSON lines in, JSON lines out. Numbers travel as strings. */
async function runProduction(cases: Case[]): Promise<bigint[][]> {
  const lines = cases.map((c) => JSON.stringify({ total: c.total.toString(), weights: c.weights.map(String) }));
  const proc = Bun.spawn(["python3", "-I", "production.py"], {
    stdin: new Blob([`${lines.join("\n")}\n`]),
    stdout: "pipe",
    stderr: "pipe",
  });
  const [out, err, code] = await Promise.all([proc.stdout.text(), proc.stderr.text(), proc.exited]);
  if (code !== 0) throw new Error(`production exited ${code}: ${err}`);
  return out
    .trim()
    .split("\n")
    .map((line) => (JSON.parse(line) as { parts: string[] }).parts.map((p) => BigInt(p)));
}

test("production equals the reference on generated and edge cases", async () => {
  const cases = [...EDGES, ...(await fc.sample(caseArb, { numRuns: RUNS, seed: SEED }))];
  const actual = await runProduction(cases);
  expect(actual.length).toBe(cases.length);
  cases.forEach((c, i) => {
    const want = allocate(c.total, c.weights);
    const got = actual[i] as bigint[];
    if (want.join(",") !== got.join(",")) {
      throw new Error(`mismatch #${i} (seed ${SEED}): total=${c.total} weights=${c.weights} want=${want} got=${got}`);
    }
    invariants(c, got);
  });
}, 60_000);

test("the reference satisfies the invariants (property, fixed seed)", async () => {
  // fast-check 5: `assert` and `sample` return promises (runners page), so await them.
  await fc.assert(
    fc.property(caseArb, (c) => invariants(c, allocate(c.total, c.weights))),
    { seed: SEED, numRuns: RUNS },
  );
});
```

## What a run proves

- The comparison is exact (integers), so no tolerance applies; for floating-point outputs use the comparator of `differential.md`.
- The seed and run count are printed in every mismatch message: `SEED=<n> bun test` replays it.
- Sampling first and comparing afterwards costs one process start for thousands of cases but gives no shrinking; when a mismatch appears, copy its case into `EDGES` and, if a smaller counterexample is wanted, run the property form of `property-based.md` on a single-case subprocess call.
