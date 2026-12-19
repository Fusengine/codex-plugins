---
name: number-theory
description: Modular arithmetic on bigint - power, inverse, CRT, Miller-Rabin primality - with the differential checks that prove each function
when-to-use: When a modular computation, a primality verdict or a CRT reconstruction is needed or must be checked
keywords: bigint, modular exponentiation, extended Euclid, modular inverse, CRT, Miller-Rabin, primality
priority: medium
related: bounds.md, constant-time.md, templates/number-theory-bigint.md
---

# Number Theory on bigint

Verified: 2026-12-17 | Sources: algorithms are textbook; every claim below was executed on Bun 1.4.5 with native `bigint` ([number-theory-bigint.md](templates/number-theory-bigint.md)), no library. The Miller-Rabin test is described at https://en.wikipedia.org/wiki/Miller%E2%80%93Rabin_primality_test (page opened 2026-12-17; the deterministic-base bounds are not quoted here because they were not read from a primary source).

**Load when:** a modular inverse, a modular power, a CRT combination or a primality verdict is needed.

## Functions and their proofs

| Function | Definition | Executed check |
|----------|------------|----------------|
| `modPow(b, e, m)` | square-and-multiply, `e >= 0`, `m > 0` | equals `7n ** 13n % 11n`; Fermat: `2^(p-1) mod p = 1` for `p = 2^61 - 1` |
| `egcd(a, b)` | returns `[g, x, y]` with `a*x + b*y = g` | used by `modInv` |
| `modInv(a, m)` | inverse of `a` modulo `m`, `null` when `gcd != 1` | `3 * inv = 1 mod 11`; `6 mod 9` has no inverse |
| `crt(r, m)` | smallest non-negative `x` for pairwise coprime moduli | `x = 2 mod 3, 3 mod 5, 2 mod 7` gives `23` |
| `isProbablePrime(n)` | Miller-Rabin, first 12 primes as bases | equals trial division for every `n` in 0..200000; rejects `3215031751`; accepts `2^61 - 1`; rejects `2^67 - 1` |

`3215031751` is a composite that is a strong pseudoprime to bases 2, 3, 5 and 7: (151 x 751 x 28351; a Python 3.9 one-base test confirmed it passes 2, 3, 5, 7 and fails 11): it shows why a handful of fixed small bases is not a proof for every input and why the template tests it by name.

## What a primality verdict means

- "Composite" is certain: a witness was found.
- "Prime" for a small `n` is certain when it matches an exhaustive reference (the template checks every `n` up to 200000 against trial division).
- "Prime" for a large `n` is probabilistic unless the bases used are known to be sufficient for that size. Say "probable prime" and name the bases; for a result that matters, run the second route (Python `pow(a, d, n)` in the stdlib, or a vetted library's primality routine).

## Differential cross-check in Python

Python 3.9 `pow(base, exp, mod)` and `pow(a, -1, m)` (inverse, 3.8+) are an independent reference for `modPow` and `modInv`: generate random cases, print them with the seed, compare. `math.gcd` and `math.isqrt` cover the rest of the small toolbox.

## Not for production secrets

JavaScript `bigint` arithmetic is variable-time: the work depends on the operands. Use this code to compute, check and teach. A modular exponentiation with a secret exponent (a private key operation) belongs to a vetted library built for it ([constant-time.md](constant-time.md)); this skill does not replace one.

## Output

State inputs, the algorithm, the independent check used, and for primality the bases and the certainty ("certain composite", "exhaustively verified prime", "probable prime").
