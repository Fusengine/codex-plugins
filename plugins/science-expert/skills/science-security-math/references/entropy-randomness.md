---
name: entropy-randomness
description: Entropy of secrets in bits, CSPRNG versus PRNG, and why statistical tests cannot prove randomness
when-to-use: When a password space, a key or token size, or a random source must be estimated or judged
keywords: entropy, bits, password space, CSPRNG, getRandomValues, secrets, Math.random, statistical tests
priority: high
related: bounds.md, constant-time.md, invented-schemes.md
---

# Entropy and Randomness

Verified: 2026-12-17 | Sources: figures computed on Bun 1.4.5 by [bounds.md](bounds.md)'s script and the check below; Python `secrets` and `hmac` documented at https://docs.python.org/3.9/library/secrets.html and https://docs.python.org/3.9/library/hmac.html (both pages opened 2026-12-17); WebCrypto https://www.w3.org/TR/WebCryptoAPI/ (opened 2026-12-17).

**Load when:** sizing a secret, judging a password policy or choosing a random source.

## Entropy of a uniformly random secret

`bits = count * log2(alphabet size)`, valid only when every symbol is chosen uniformly and independently by a CSPRNG (executed):

| Secret | Bits |
|--------|------|
| 8 characters from 62 symbols | 47.6 |
| 4 words from a 7776-word list | 51.7 |
| 6 words from a 7776-word list | 77.5 |
| 16 random bytes | 128 |

A human-chosen password has far less entropy than its length suggests; the formula applies to generated secrets. State "generated uniformly" or "human-chosen: formula does not apply".

## Entropy is not a property of a string

Shannon entropy of one observed string measures its character frequencies, not how it was produced: `0123456789abcdef` has maximal per-character entropy and is fully predictable. Entropy belongs to the generating process. Report the process (CSPRNG, dice, list size) and its parameters.

## CSPRNG versus PRNG

| Need | Use | Not |
|------|-----|-----|
| Keys, tokens, nonces, salts | `crypto.getRandomValues` (Bun, WebCrypto); Python `secrets` | `Math.random()`, `random` module |
| Reproducible tests and simulations | a seeded PRNG with the seed printed | an unseeded source whose run cannot be replayed |

`@noble/hashes/utils.js` exports `randomBytes` (checked in the 2.5.0 export list) as a wrapper around the platform source.

## Statistical tests cannot prove randomness

A test can reject a source; it cannot certify one. Executed demonstration: the repeating byte sequence 0, 1, ..., 255 has exactly half of its bits set (1024 of 2048, a perfect monobit result) and is completely predictable. So:

- Use statistics to catch a broken source (bias, repetition), never as evidence of security.
- The security argument for a random source is its design and the platform's documentation, not a p-value.
- For simulation (not secrets), state the PRNG, the seed and the number of draws.

## Output

Report the source, the formula inputs, the resulting bits, and the attacker assumptions from [bounds.md](bounds.md) when translating bits into time.
