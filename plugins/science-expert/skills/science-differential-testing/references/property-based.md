---
name: property-based
description: Property-based tests from invariants with fast-check 5 on Bun - shrinking, seeds and exact replay, numeric edge cases, and the maintained equivalents in Python, Rust, Go, PHP and Swift
when-to-use: Writing or auditing properties, replaying a failure, or choosing a property-testing library for a language
keywords: fast-check, property-based testing, shrinking, seed, replay, Hypothesis, proptest, rapid, Eris, PropertyBased, invariants
priority: high
related: differential.md, metamorphic.md, templates/differential-harness.md
---

# Property-based tests

**Load when:** an invariant can be stated for all inputs of a domain, or a generated test failed and must be replayed.

Verified: 2026-12-17 | Sources: https://fast-check.dev/docs/reference/runners/ (`assert`, `sample` return promises), https://fast-check.dev/docs/api/interfaces/Parameters/ (`seed`, `path`, `numRuns`, `endOnFailure`, `examples`), https://fast-check.dev/docs/reference/arbitraries/primitives/number/ (`integer`, `float` options), registry data of 2026-12-17 (PyPI, npm, crates.io, proxy.golang.org, Packagist, Swift Package Index).

---

## Where properties come from

| Invariant | Example | Strength |
|-----------|---------|----------|
| Agreement with an oracle | production equals reference | strongest (see `differential.md`) |
| Round trip | `decode(encode(x)) == x` | high |
| Conservation | parts sum to the total | high |
| Idempotence | `sort(sort(x)) == sort(x)` | medium |
| Monotonicity | larger weight never gets a smaller share | medium |
| Bounds | result lies between floor and ceil of the exact value | high |
| Relation between runs | see `metamorphic.md` | when no oracle exists |

A property that is always true by construction (testing the generator) proves nothing; read the property back and ask which defect would fail it.

## fast-check 5 on Bun: shrinking, seeds, replay

fast-check generates inputs, and on failure shrinks them to a minimal counterexample and prints the parameters that replay it. In version 5 `assert` and `sample` return promises: `await` them, and write the test function as `async`. Import with `import * as fc from "fast-check"` (version 5 has no default export; `import fc from` fails on Bun 1.4.5).

```ts
// property.ts
import { strict as assert } from "node:assert";
import * as fc from "fast-check";

// 1. A failing property reports its replay parameters and a shrunk counterexample.
const belowLimit = fc.property(fc.integer({ min: 0, max: 1000 }), (n) => n < 500);
let report = "";
try {
  await fc.assert(belowLimit, { seed: 42, numRuns: 100 });
} catch (error) {
  report = String(error);
}
assert.ok(report.includes("Counterexample: [500]"), report);
console.log(report.split("\n").slice(0, 3).join("\n"));

// 2. Replay: the same seed and path re-run only the shrunk counterexample.
const replayed = /\{ seed: (\d+), path: "([\d:]+)"/.exec(report);
assert.ok(replayed);
let replayReport = "";
try {
  await fc.assert(belowLimit, { seed: Number(replayed[1]), path: replayed[2] as string, endOnFailure: true });
} catch (error) {
  replayReport = String(error);
}
assert.ok(replayReport.includes("Counterexample: [500]"));
console.log("replay    :", replayReport.split("\n")[2]);

// 3. Numeric edge cases: default doubles include NaN and infinities, so exclude them on purpose.
const wild = await fc.sample(fc.double(), { numRuns: 5000, seed: 1 });
const tame = await fc.sample(fc.double({ noNaN: true, noDefaultInfinity: true }), { numRuns: 5000, seed: 1 });
const hasSpecial = (xs: number[]) => xs.some((x) => !Number.isFinite(x));
console.log("default doubles contain NaN/Infinity:", hasSpecial(wild), "| restricted:", hasSpecial(tame));
assert.ok(hasSpecial(wild) && !hasSpecial(tame));

// 4. A real property: sorting is idempotent and keeps the length.
await fc.assert(
  fc.property(fc.array(fc.integer()), (xs) => {
    const once = [...xs].sort((a, b) => a - b);
    const twice = [...once].sort((a, b) => a - b);
    return once.length === xs.length && once.every((v, i) => v === twice[i]);
  }),
  { seed: 7, numRuns: 1000 },
);
console.log("sort properties hold over 1000 runs (seed 7)");
```

Rules that follow:

- Fix the seed in CI and print it on failure; a random seed in a test that cannot be replayed is noise. Run extra seeds in a scheduled job.
- `examples: [...]` in the parameters prepends your permanent edge cases to every run.
- Decide on purpose whether NaN and infinities are part of the domain; the default generators include them.
- Generate in the domain of the spec (valid inputs); test invalid inputs in separate, explicit cases.

## Equivalents per language (registry-checked 2026-12-17)

| Language | Library (version, date) | Notes |
|----------|-------------------------|-------|
| TypeScript | `fast-check` 5.0.0 (2026-12-16) | https://fast-check.dev/; `@fast-check/vitest` 0.6.2 targets Vitest, not `bun:test` |
| Python | `hypothesis` 6.177.1 (2026-12-17) | requires Python >=3.11, so tier 3 (uv); https://hypothesis.readthedocs.io/ |
| Rust | `proptest` 1.12.0 (2026-10-10) | https://proptest-rs.github.io/proptest/ (its page says passive maintenance); `quickcheck` 1.1.0 |
| Go | `pgregory.net/rapid` v1.3.0 (2026-03-30) | https://pkg.go.dev/pgregory.net/rapid, shrinks and persists failures; `gopter` is stale |
| PHP | `giorgiosironi/eris` 1.4.0 (2026-12-07) | https://github.com/giorgiosironi/eris, PHPUnit ecosystem, PHP ^8.1 |
| Swift | `PropertyBased` 2.1.0 of `x-sheep/swift-property-based` (2026-11-25) | https://swiftpackageindex.com/x-sheep/swift-property-based, Swift 6.2+; SwiftCheck is unmaintained since 2022 |

The reference stays in one language and the production code in its own; the harness compares them (`cross-language-harness.md`), and each language's library runs the invariants on its own side.
