---
name: science-security-math
description: "Use when the mathematics behind security must be computed or proven — modular arithmetic and number theory, primes, entropy and password-space estimates, randomness quality, collision and birthday bounds, constant-time reasoning, checking a cryptographic primitive or protocol implementation against official test vectors (NIST CAVP/ACVP, Wycheproof, RFC vectors), or labelling an invented scheme. Do not use for: security audits, weak-crypto scanning, CVE or dependency checks (security-expert: plugins/security-expert/skills/security-scan/, auth-audit/); choosing auth flows (auth-audit)."
---

<objective>
Computes and proves the mathematics behind security: number theory on bigint, entropy and
brute-force cost, birthday bounds, constant-time claims backed by measurement, and
conformance of a primitive against official test vectors. An invented scheme may be built,
but it is delivered only with executed functional proof and the exact label
"works, attack resistance unproven".
Not covered: audits, weak-crypto scanning, CVE and dependency checks (the security-expert
agent: $security-expert:security-scan, $security-expert:cve-research, $security-expert:auth-audit),
choosing auth flows.
</objective>

# Security Mathematics

Follow OpenAI's Usage Policies: https://openai.com/policies/usage-policies/

## Agent Workflow (mandatory)

Before any change, launch in parallel (one message, one `spawn_agent` call each):

1. **explore-codebase** - find the primitives, key sizes, vector files and tests already in the project
2. **research-expert** - confirm library versions and fetch the official vector source with its date
3. **mcp__context7__query-docs** (`@noble/hashes`, `@noble/curves`) - confirm every import path and call before writing it

Then run the proof (runtime order in `science-compute-verify`). After writing files in a repo, run **sniper**. Audits and scans of an existing system go to **security-expert**.

---

## Overview

| Question | Method | Reference |
|----------|--------|-----------|
| Modular inverse, CRT, primality | bigint code checked against a second route | [number-theory.md](references/number-theory.md) |
| How strong is a secret or a random source | entropy in bits, CSPRNG versus PRNG, limits of statistical tests | [entropy-randomness.md](references/entropy-randomness.md) |
| Brute-force cost, collisions, nonce reuse risk | birthday bound and search cost with stated assumptions | [bounds.md](references/bounds.md) |
| Does this code leak through timing | two-class timing test, positive control, limits | [constant-time.md](references/constant-time.md) |
| Does this implementation match the standard | official vectors through a runner with pass/fail counts | [test-vectors-crypto.md](references/test-vectors-crypto.md) |
| I invented a scheme | functional proof plus the label | [invented-schemes.md](references/invented-schemes.md) |

---

## Critical Rules

1. **Vetted library first** - hashes, MACs, KDFs and curves come from an audited library (`@noble/hashes`, `@noble/curves`, WebCrypto `crypto.subtle`, or Python stdlib `hashlib`, `hmac`, `secrets`). Write your own primitive only when invention is the task.
2. **Invention is allowed, delivery needs proof** - executed functional correctness (vectors where they exist, round-trip and tamper properties, a mutation control) and the exact label "works, attack resistance unproven". Passing tests never support a word like "secure".
3. **Vectors come from the official source with date** - Wycheproof, NIST CAVP/ACVP, RFC appendices; record URL, commit or version, retrieval date; the runner prints counts and fails when the declared count differs from the run count.
4. **Constant time is claimed only with measurement** - and the measurement states its method, platform, sample count and verdict band; a test that cannot flag a known leaky function (positive control) proves nothing.
5. **Assumptions are printed** - attacker guess rate, threat model, and entropy source are inputs shown next to the figure, never silent constants.
6. **Randomness for secrets is a CSPRNG** - `crypto.getRandomValues` or Python `secrets`; `Math.random()` and seeded PRNGs are for simulation and tests only.
7. **Never compare secrets with `==`** - use the library's equality helper; Python `hmac.compare_digest`.

---

## Architecture

```
question -> vetted primitive or own reference -> official vectors / properties / bounds
  -> executed report (pass/fail counts, seeds, assumptions) -> label on any invented part
```

Route order: Bun + TypeScript with the npm libraries above; Python 3.9 stdlib second (`hashlib`, `hmac`, `secrets`, `random` for seeded tests); uv + Python `cryptography` 51.0.1 only when installed and a task needs a primitive absent from the first two.

---

## Versions

Pinned versions:

```yaml
"@noble/hashes": "2.5.0 (2026-12-06; npm, MIT; import from sub-paths with .js, e.g. @noble/hashes/sha2.js)"
"@noble/curves": "2.5.0 (2026-12-07; npm, MIT)"
fast-check: "5.0.0 (2026-12-16; npm; no default export, use import * as fc)"
bun: "1.4.5 (WebCrypto crypto.subtle and bun:test proven by execution)"
wycheproof-vectors: "C2SP/wycheproof testvectors_v1, Apache-2.0, file hmac_sha256_test.json last commit 2025-10-02 (e0df04e0)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Number theory** | [number-theory.md](references/number-theory.md) | inverse, CRT, modular power, primality |
| **Entropy and randomness** | [entropy-randomness.md](references/entropy-randomness.md) | password space, CSPRNG, statistical tests |
| **Bounds** | [bounds.md](references/bounds.md) | birthday, brute force, security level |
| **Constant time** | [constant-time.md](references/constant-time.md) | timing claims, comparison helpers |
| **Test vectors** | [test-vectors-crypto.md](references/test-vectors-crypto.md) | CAVP, Wycheproof, RFC vectors |
| **Invented schemes** | [invented-schemes.md](references/invented-schemes.md) | what can be proven, the label |

### Templates

| Template | When to Use |
|----------|-------------|
| [vector-runner.md](references/templates/vector-runner.md) | run a Wycheproof MAC vector file, two implementations, negative control |
| [number-theory-bigint.md](references/templates/number-theory-bigint.md) | modPow, inverse, CRT, Miller-Rabin with differential checks |
| [invented-scheme-proof.md](references/templates/invented-scheme-proof.md) | `bun test` property proof of an invented construction |
| [timing-check.md](references/templates/timing-check.md) | two-class Welch timing test with a positive control |

---

## Quick Reference

```bash
bun add @noble/hashes@2.5.0 fast-check@5.0.0
curl -sO https://raw.githubusercontent.com/C2SP/wycheproof/main/testvectors_v1/hmac_sha256_test.json
bun vector-runner.ts hmac_sha256_test.json --impl webcrypto   # runner saved from vector-runner.md
bun test invented-scheme.test.ts                              # saved from invented-scheme-proof.md
```

---

## Best Practices

### DO
- Run the official vectors against every implementation you ship, including a second implementation as a cross-check
- Add a negative control to each proof (a broken implementation must fail the runner)
- Write the label on the invented part and keep vetted primitives underneath it
- Report attacker assumptions together with every strength figure

### DON'T
- Describe an invented scheme as "secure", "unbreakable" or "military-grade"
- Treat a randomness test passing as proof of unpredictability (a counter can pass a bit-balance test)
- Claim constant time from reading source or from one lucky timing run
- Store keys, real secrets or real user data in tests or examples

---

## Related skills

- science-compute-verify
- science-differential-testing
- science-numerics
- $security-expert:security-scan
- $security-expert:auth-audit
- $security-expert:cve-research
