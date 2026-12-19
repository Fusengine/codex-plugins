---
name: test-vectors-crypto
description: Where official cryptographic test vectors live (Wycheproof, NIST CAVP, RFC appendices), how to record their provenance, and how to run them with pass/fail counts
when-to-use: When a hash, MAC, KDF, cipher or signature implementation must be checked for conformance
keywords: Wycheproof, CAVP, ACVP, RFC 4231, test vectors, HMAC, conformance, vector runner, provenance
priority: critical
related: templates/vector-runner.md, invented-schemes.md, constant-time.md
---

# Cryptographic Test Vectors

Verified: 2026-12-17 | Sources (opened 2026-12-17): Project Wycheproof https://github.com/C2SP/wycheproof (community-managed JSON vectors with JSON schemas; Apache-2.0 per the GitHub API; 338 `*_test.json` files under `testvectors_v1` at retrieval); NIST CAVP https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program (validation testing of approved algorithms); RFC 4231 https://www.rfc-editor.org/rfc/rfc4231 (HMAC-SHA-2 identifiers and test vectors); RFC 5869 https://www.rfc-editor.org/rfc/rfc5869 (HKDF; its vectors were not read here). The ACVP pages of NIST could not be read (blocked by an anti-bot page), so ACVP is not described beyond the noble-hashes README line "differential tests & ACVP vectors" (https://github.com/paulmillr/noble-hashes).

**Load when:** implementing, porting, wrapping or reviewing a primitive.

## Sources and what each is good for

| Source | Strength | Format |
|--------|----------|--------|
| Wycheproof | edge cases and known-attack vectors (modified tags, invalid inputs), expected `valid` / `invalid` / `acceptable` per case | JSON per algorithm, same shape across languages |
| NIST CAVP | official known-answer tests for approved algorithms | files and validation documentation on csrc.nist.gov |
| RFC appendices | the specification's own examples, short and citable | text in the RFC |

Wycheproof is the best first stop for a JavaScript or cross-language project because the JSON loads anywhere.

## Provenance record (mandatory)

```
file:       testvectors_v1/hmac_sha256_test.json
source:     https://github.com/C2SP/wycheproof (Apache-2.0)
commit:     e0df04e0c033f2d25c5051dd06230336c7822358 (last commit touching the file, 2025-10-02)
retrieved:  2026-12-17
sha256:     2d201cfa61d1bf95e6f5d07d96634b4a348b31e8eaa277ad7c8d09677b7a743f
declared:   174 tests (numberOfTests)
```

Keep the downloaded file out of the repository unless the licence and size allow it; record the hash so a rerun proves the same input. This record covers a downloaded file; a vector transcribed by hand uses the per-vector record of [test-vectors.md](../../science-differential-testing/references/test-vectors.md).

## Reading a Wycheproof MAC file

Fields used by the runner: `testGroups[].tagSize` (bits; a tag shorter than the full MAC means truncation), `tests[].key`, `msg`, `tag` (hex), `result`. Meaning of `result`:

- `valid`: the implementation must produce this tag.
- `invalid`: the implementation must not accept it (a verifier returns false; a generator's output must differ).
- `acceptable`: either outcome is allowed; the runner counts these separately and never fails on them.

## Executed result (Wycheproof `hmac_sha256_test.json`, 174 vectors)

| Implementation | Result |
|----------------|--------|
| `@noble/hashes` 2.5.0 `hmac(sha256, ...)` | run 174, pass 174, fail 0 |
| WebCrypto `crypto.subtle` HMAC SHA-256 (Bun 1.4.5) | run 174, pass 174, fail 0 |
| Negative control: noble with one tag bit flipped | pass 104, fail 70 (all 66 valid vectors fail, plus 4 invalid vectors the broken tag now matches; exit code 1) |

The negative control is what makes the green runs mean something. The runner also throws when the vectors run differ from `numberOfTests`, so a truncated file cannot pass.

## RFC vector, inline

RFC 4231 section 4.2 (Test Case 1): key is twenty bytes of `0b`, data is `"Hi There"`, and HMAC-SHA-256 is `b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7`. Executed: `@noble/hashes` returned exactly that value.

```ts
import { hmac } from "@noble/hashes/hmac.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

const key = new Uint8Array(20).fill(0x0b);
const tag = bytesToHex(hmac(sha256, key, new TextEncoder().encode("Hi There")));
console.log(tag === "b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7");
```

## Rules

1. No vectors, no conformance claim: an implementation "follows the standard" only after its vectors ran.
2. An invented construction has no official vectors; its proof is [invented-schemes.md](invented-schemes.md).
3. The runner is in [vector-runner.md](templates/vector-runner.md); adapt only the `MacFn` adapter and the field names for another file type (the schema file named in the vector's `schema` field documents the shape).
