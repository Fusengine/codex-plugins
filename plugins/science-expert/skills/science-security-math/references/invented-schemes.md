---
name: invented-schemes
description: What can be proven about a newly invented algorithm or cryptographic scheme (functional correctness) and what cannot (attack resistance), with the exact label to attach
when-to-use: When the owner or the task asks for a new algorithm, scheme or protocol rather than a vetted one
keywords: invented scheme, custom cryptography, functional correctness, property tests, mutation control, label, attack resistance unproven
priority: critical
related: test-vectors-crypto.md, constant-time.md, bounds.md, templates/invented-scheme-proof.md
---

# Invented Schemes: Proof and Label

Verified: 2026-12-17 | Sources: the property tests, the mutation control and their results were executed on Bun 1.4.5 with `@noble/hashes` 2.5.0 and `fast-check` 5.0.0 ([invented-scheme-proof.md](templates/invented-scheme-proof.md)). The decision behind this page: the agent may invent, and must prove that it works by executed code (invention rule of the `math-physics-expert` agent, [agent file](../../../agents/math-physics-expert.toml)).

**Load when:** something new is being designed, including a variation of a known construction.

## The two kinds of claim

| Claim | Can executed code prove it | How |
|-------|----------------------------|-----|
| It computes what its specification says (round trip, tamper detection, determinism, input validation) | yes | property tests, vectors for the vetted parts, a mutation control |
| An attacker cannot break it | no | a failed attack attempt is not a proof; only review by cryptographers over time builds confidence |

So the deliverable states the first, and labels the second:

> **works, attack resistance unproven**

Use these exact words next to the construction in code comments, documentation and the report. Do not replace them with "secure", "hardened" or "unbreakable", and do not drop them because the tests are green.

## Method

1. **Specify** the scheme in a few lines: inputs, outputs, intended property, assumptions.
2. **Build on vetted primitives** (HMAC, HKDF, SHA-2 from `@noble/hashes`, or WebCrypto). Only the composition is new; the primitives keep their own official vectors ([test-vectors-crypto.md](test-vectors-crypto.md)).
3. **Reference implementation first**, a second implementation for differential comparison when feasible (another language or a separate straightforward version).
4. **Properties** with a fixed seed and a stated run count: round trip for any key, nonce, associated data and message length from empty to larger than a block; any single-bit change of the output is rejected; wrong key, nonce or associated data is rejected; same input gives same output where determinism is intended.
5. **Mutation control**: break one line on purpose (remove the tag check) and show that the tests fail. In the executed proof, removing the tag verification made 2 of 5 tests fail.
6. **Sanity statistics** (bit balance of a keystream) only as a check for gross defects; they prove nothing about security ([entropy-randomness.md](entropy-randomness.md)).
7. **Bounds** for the usage limits that follow from the design: nonce size and message count ([bounds.md](bounds.md)).
8. **Timing**: no claim unless measured ([constant-time.md](constant-time.md)).

## Reporting an invented scheme

```
scheme:       <name, one-line spec>
built from:   <vetted primitives and versions>
functional:   <tests run, seeds, run counts, mutation control result>
label:        works, attack resistance unproven
not claimed:  security against any attacker, timing safety, side channels
use instead:  <vetted construction that does the same job>
```

Always name the vetted alternative. The honest value of an invented scheme is learning, a prototype or a research object; for protecting real data, the vetted construction wins.
