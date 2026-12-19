---
name: science-differential-testing
description: Use when proving that an implementation computes what it should - differential testing of production code against a reference implementation, property-based tests (fast-check, Hypothesis, proptest, rapid, Eris, PropertyBased), metamorphic tests, official test vectors, golden files, fuzzing for numeric edge cases, and cross-language comparison harnesses. Not for test-first workflow of ordinary features (tdd), computing a single figure (science-compute-verify) or security fuzzing campaigns (security-expert).
---

<objective>
Proves an implementation against a reference: a clear reference, a comparator with
tolerances from the spec, generated and edge-case inputs with recorded seeds, official
vectors where they exist, metamorphic relations where no oracle exists, and a harness
that drives code in any language over JSON lines. Not covered: test-first workflow of
ordinary features ($ai-pilot:tdd), producing one figure (science-compute-verify),
security fuzzing campaigns and audits (security-expert).
</objective>

# Differential, property and vector testing

## Agent Workflow (mandatory)

Before writing a harness, spawn in parallel, one `spawn_agent` call each:

1. **explore-codebase** - the production code, its signature, existing tests, tolerances and units in use
2. **research-expert** - the official test vectors and the spec of the algorithm; the current version of the property library of the production language
3. **mcp__context7__query-docs** - the property-testing library of each language involved

Detect runtimes first (`science-compute-verify`, `runtime-detection.md`). After the harness, run **sniper** on files kept in the repository.

---

## Overview

| Situation | Method | Reference |
|-----------|--------|-----------|
| A reference can be written | differential test: same inputs, compare outputs | [differential.md](references/differential.md) |
| An invariant holds for all inputs | property test with shrinking and replayable seed | [property-based.md](references/property-based.md) |
| No oracle, but relations between runs | metamorphic test | [metamorphic.md](references/metamorphic.md) |
| A standard publishes known answers | official vectors, stored with provenance | [test-vectors.md](references/test-vectors.md) |
| Code in Rust, Go, Swift, PHP or Python | adapter over JSON lines driven from Bun | [cross-language-harness.md](references/cross-language-harness.md) |
| A speed claim | repeated, warmed-up, machine-stated measurement | [benchmarking.md](references/benchmarking.md) |

---

## Critical Rules

1. **Reference first, spec first** - write the spec (inputs, domain, tolerances, tie-breaks, errors) and an independent reference before judging the production code.
2. **Tolerances come from the spec** - exact equality for integers, decimals and strings; absolute plus relative tolerance for floats; never widened to turn a run green.
3. **Seeds and counts are reported** - every failure prints seed, case index, input, wanted and got; every pass reports how many cases and which seed.
4. **Edge cases are explicit** - 0, negatives, ties, one element, empty, NaN and infinities (in or out of domain on purpose), extremes; list them in the harness, do not rely on the generator.
5. **The harness must be able to fail** - plant a defect once (negative control) and see the run fail before trusting a green run.
6. **Vectors before inventions** - an official vector set is run first; an invented construction has none and keeps its "works, attack resistance unproven" label.
7. **Await fast-check 5** - `assert` and `sample` return promises; import with `import * as fc from "fast-check"`.
8. **Floats cross languages as bits** - integers above 2^53 as strings, floats as hex bit patterns or compared after parsing, never as printed text.

---

## Architecture

```
scratch/diff/                    # task folder, never the repository
├── reference.ts                 # independent reference (Bun) or reference.py (stdlib)
├── production.<ext>             # adapter: one JSON line in, one JSON line out
├── diff.test.ts                 # generated + edge cases, comparator, invariants (bun test)
├── vectors.json                 # official vectors with source URL and date
└── package.json + bun.lock      # fast-check@5.0.0, exact
```

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (authoring machine, 2026-12-17)"
fast-check: "5.0.0 (2026-12-16); assert and sample return promises, no default export"
python-stdlib: "3.9 floor, production adapters use json, fractions, hmac"
hypothesis: "6.177.1 (2026-12-17), requires Python >=3.11, tier 3 via uv only"
proptest: "1.12.0 (2026-10-10)"
rapid: "pgregory.net/rapid v1.3.0 (2026-03-30)"
eris: "giorgiosironi/eris 1.4.0 (2026-12-07), PHP ^8.1"
swift-property-based: "x-sheep/swift-property-based 2.1.0 (2026-11-25), Swift 6.2+"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Differential** | [differential.md](references/differential.md) | choosing the reference and the comparator, triaging a mismatch |
| **Property-based** | [property-based.md](references/property-based.md) | writing properties, replay, per-language libraries |
| **Metamorphic** | [metamorphic.md](references/metamorphic.md) | no oracle available |
| **Test vectors** | [test-vectors.md](references/test-vectors.md) | RFC, Wycheproof, NIST vectors |
| **Cross-language** | [cross-language-harness.md](references/cross-language-harness.md) | protocol, float and big-integer exchange |
| **Benchmarking** | [benchmarking.md](references/benchmarking.md) | any performance claim |

### Templates

| Template | When to Use |
|----------|-------------|
| [differential-harness.md](references/templates/differential-harness.md) | Reference + Python adapter + fast-check harness with negative control |

---

## Quick Reference

```bash
bun add --exact fast-check@5.0.0     # in the scratch folder
bun test                             # seed 20261217 by default
SEED=7 RUNS=500 bun test             # replay or vary
PROD_BUG=1 bun test                  # negative control: must fail
```

---

## Best Practices

### DO
- Send the whole batch through one subprocess call and compare line by line
- Keep a permanent edge-case list; add every past mismatch to it
- Report counts, seed, runtime versions and the vector sources
- Run the same invariants on the reference and on the production output

### DON'T
- Compare printed floats, or let `==` decide on NaN and signed zero
- Raise a tolerance without an error bound
- Trust a green run from a harness that was never made to fail
- Write the reference by translating the production code line by line

---

## Related skills

- science-compute-verify
- science-numerics
- science-security-math
- science-algorithm-design
- $ai-pilot:tdd
- $security-expert:security-scan
