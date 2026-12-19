---
name: constant-time
description: What constant time means, how to measure a timing difference with two input classes, and why a passing test is never a proof
when-to-use: When code compares or processes secrets and someone asks whether it leaks through timing
keywords: constant time, timing side channel, dudect, Welch t-test, secret comparison, compare_digest, positive control
priority: high
related: number-theory.md, entropy-randomness.md, templates/timing-check.md
---

# Constant Time

Verified: 2026-12-17 | Sources: dudect paper "Dude, is my code constant time?" (Reparaz, Balasch, Verbauwhede) https://eprint.iacr.org/2016/1123 (abstract read 2026-12-17: leakage-detection technique, black-box capable) and the dudect repository https://github.com/oreparaz/dudect (README read 2026-12-17: asks "My code passes this test. Does it mean it is really time constant?" and answers "Absolutely not"); Python `hmac.compare_digest` https://docs.python.org/3.9/library/hmac.html. Timing figures were measured by [timing-check.md](templates/timing-check.md) on one macOS machine under Bun 1.4.5.

**Load when:** code handles a secret (key, tag, token, password hash) and a timing claim is requested.

## Meaning

A routine is constant time when its execution time does not depend on secret values. A comparison that returns at the first differing byte leaks how many leading bytes matched, which can let an attacker recover a secret by guessing byte by byte. The fix is to compare all bytes and combine the differences without branching on them.

## Use the library's comparison

Python `hmac.compare_digest(a, b)` is the standard-library helper for comparing digests and tokens. On Bun and Node, `timingSafeEqual` from `node:crypto` compares two buffers of the same byte length (it throws on a length mismatch, executed on Bun 1.4.5) and, per the Node.js documentation (https://nodejs.org/api/crypto.html, read through Context7 on 2026-12-17), does not guarantee that the surrounding code is timing-safe. Do not write a custom comparison for production secrets and do not use `==`. The comparison inside the vector runner and the invented-scheme proof of this skill is a plain one and says so: they check functionality, not timing.

## Measuring: two classes, many samples, a statistic

The dudect idea: run the function on two input classes (for example "secret equals guess" versus "differs at the first byte"), interleave the runs at random, collect timings, and test whether the two timing distributions differ (Welch's t-test). A large |t| means a measurable dependence.

Measured here (Bun 1.4.5, 64-byte buffers, 2000 calls per timing, 3000 timings per run):

| Function | Observation | |t| |
|----------|-------------|-----|
| Early-exit compare | about 0.9 ns/call when the first byte differs, about 26 ns when only the last differs | 391 to 441 |
| Accumulating compare | about 19 to 25 ns in both classes, last-byte class 0.5 to 0.8 ns slower | 5.7, 8.2, 6.2, 8.8, and once 33.8 |

The early-exit function is flagged by a wide margin in every run (|t| up to 797): that is the positive control, and the test is only trusted because it can catch a known leak. The accumulating function shows a small, repeatable difference whose |t| ranged from inconclusive to "leak suspected" between runs: the honest statement is "small difference seen, cause unexplained, test unstable on this runtime", not "constant time". Five runs in total (three with the first draft of the template, two with the final code).

## What a clean result means

- It means this test, on this machine, runtime and input pair, found nothing above its threshold.
- It does not cover other input classes, other CPUs, a different JIT state, microarchitectural effects, or the code compiled differently next release.
- Thresholds are choices: state them. The template uses |t| over 10 for "leak suspected" and 4 to 10 for "inconclusive"; these are its own bands, not a standard.

## Claim wording

| Evidence | Allowed sentence |
|----------|------------------|
| Source read only | "not measured" |
| Timing test, flagged | "timing leak measured: t = ..." |
| Timing test, nothing found | "no timing difference detected by this test (method, samples, platform)" |
| Library documents constant-time design | cite the library's documentation, and still say "not measured here" |

Never write "constant time" without a measurement line next to it.
