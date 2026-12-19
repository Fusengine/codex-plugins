---
name: bounds
description: Birthday bound, brute-force search cost and security levels, computed with stated attacker assumptions
when-to-use: When collision risk, nonce or identifier size, hash length or brute-force time must be quantified
keywords: birthday bound, collision probability, brute force, security level, nonce, hash length, guesses per second
priority: high
related: entropy-randomness.md, constant-time.md, invented-schemes.md
---

# Bounds: Collisions and Brute Force

Verified: 2026-12-17 | Sources: standard probability (the birthday approximation `p = 1 - exp(-k(k-1) / 2N)`); all figures computed on Bun 1.4.5 by running the script below. The guess rate is an assumption, printed with every result.

**Load when:** sizing identifiers, nonces, hashes or secrets, or translating bits into search time.

## Birthday bound

For `k` uniform draws from `N = 2^n` values, `P(collision) = 1 - exp(-k(k-1) / (2N))`; a 50% chance needs about `1.1774 * 2^(n/2)` draws. Executed:

| Case | Result |
|------|--------|
| 64-bit value, 50% collision | after 5.057e9 draws |
| 128-bit value, 50% collision | after 2.172e19 draws |
| 32-bit ids, 100000 draws | P(collision) = 0.6878 |
| 96-bit random nonces, 2^32 draws | P(collision) = 1.164e-10 |

A collision-resistance level is half the output bits: a 256-bit hash gives about 128 bits against collisions. For random nonces, the budget is the number of messages under one key, not the number of keys.

## Brute-force cost

Expected time to find a secret of `b` bits is half the space divided by the guess rate: `2^(b-1) / rate`. At an assumed 1e10 guesses per second (executed):

| Bits | Expected search time |
|------|----------------------|
| 40 | 0.02 hours |
| 47.63 (8 chars from 62 symbols) | 3.03 hours |
| 64 | 29.2 years |
| 80 | 1.92e6 years |

The rate is the weak part of the claim. A slow, salted password hash lowers it by orders of magnitude; a leaked fast hash raises it. Write the rate, the hash or KDF assumed, and the hardware class next to the figure, and show the result for two rates.

## Script

```ts
// bounds.ts - entropy, brute-force and birthday figures with explicit assumptions.
const bits = (alphabet: number, count: number): number => count * Math.log2(alphabet);

/** P(at least one collision) among k uniform draws from 2^n values. */
function collisionProbability(n: number, k: number): number {
	return -Math.expm1((-k * (k - 1)) / (2 * 2 ** n));
}

const rate = 1e10; // ASSUMPTION: guesses per second; replace with the real threat model
const seconds = 2 ** (bits(62, 8) - 1) / rate;
console.log(`8 chars from 62 symbols: ${bits(62, 8).toFixed(1)} bits, expected ${(seconds / 3600).toFixed(2)} hours at ${rate.toExponential(0)}/s`);
console.log(`32-bit ids, 100000 draws: P = ${collisionProbability(32, 100000).toFixed(4)}`);
console.log(`96-bit nonces, 2^32 draws: P = ${collisionProbability(96, 2 ** 32).toExponential(3)}`);
```

`expm1` keeps the small probabilities accurate: `1 - Math.exp(-x)` loses digits when `x` is tiny.

## Limits

These are generic-attack bounds on ideal primitives. They say nothing about structural weaknesses, side channels or misuse (nonce reuse, key reuse, truncated MACs). A bound is an upper limit on strength under its assumptions, never a certificate.
