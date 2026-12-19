---
name: floating-point
description: IEEE 754 binary64 behaviour, ulp, cancellation and summation (naive, Neumaier, math.fsum) with measured errors
when-to-use: A float result is suspected wrong, a sum of many terms, a difference of close numbers, comparing floats
---

# Floating Point

Verified: 2026-12-17 | Sources: https://docs.python.org/3.9/library/math.html (fsum), https://en.wikipedia.org/wiki/Kahan_summation_algorithm (Neumaier variant). Every figure below comes from [precision-crosscheck.md](templates/precision-crosscheck.md) or [precision-crosscheck-py.md](templates/precision-crosscheck-py.md), executed 2026-12-17.

## What a float64 is

JavaScript `number` and Python `float` are IEEE 754 binary64: 53 significant bits, relative spacing at most `Number.EPSILON` = 2^-52 (about 2.2e-16). A decimal such as 0.1 is stored as the nearest binary value, so it is slightly off. Each basic operation (+, -, *, /, sqrt) is correctly rounded: the result is the nearest float to the exact result of the two stored inputs. Errors come from storing inputs, from accumulating many roundings, and from cancellation.

## Measure error in ulps

One ulp is the gap between a float and the next one. Reporting "error 0.4 ulp" is portable across magnitudes; "error 1e-12" is not. The template computes the ulp by reading the next float through a shared `Float64Array`/`BigInt64Array` buffer (Python: `math.ulp`).

## The three failure modes

| Mode | Example (measured) | Fix |
|------|--------------------|-----|
| Accumulation | one million additions of 0.1 drift by about 9.2e4 ulps | `math.fsum` (Python) or Neumaier (TS): within one ulp |
| Absorption | `[1e16, 1, -1e16, 1]` sums to 1 naively, exact answer is 2 | compensated summation returns 2 |
| Cancellation | `(1 - cos x) / x^2` at x = 1e-8 returns 0, answer 0.5 | rewrite: `2 sin^2(x/2) / x^2`, error 0.04 ulp |

Cancellation is a loss in the formula, not in the arithmetic: subtracting two nearly equal numbers exposes the error already present in them. No higher-precision float rescues a badly conditioned formula for free; rewrite algebraically first, then confirm against a higher-precision reference.

## Summation choices

- `math.fsum` (Python): tracks several partial sums, returns an accurate sum; Python 3.9 docs show `sum` giving 0.9999999999999999 and `fsum` giving 1.0 for ten 0.1s.
- Neumaier (improved Kahan-Babuska): correct also when the next term is larger than the running sum, which plain Kahan is not; used in the TS template.
- Sorting terms by magnitude helps but proves nothing: still check against an exact or high-precision reference.
- A compiler or engine may reorder or fuse operations; do not rely on compensated algorithms under fast-math flags (relevant to Rust/Swift/C ports, not to Bun or CPython).

## Comparing floats

Never `==` on computed floats. Use `|a - b| <= atol + rtol * max(|a|, |b|)` with tolerances from [tolerances.md](tolerances.md). Exact equality is valid only for values that are exactly representable and exactly computed (integers below 2^53, powers of two).

## Exchanging floats between runtimes

Printed floats differ by language and formatting. Exchange reference data as strings with 17 significant digits (round-trip safe for binary64) or as hex floats, never as rounded displays.
