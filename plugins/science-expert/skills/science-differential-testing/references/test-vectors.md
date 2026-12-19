---
name: test-vectors
description: Using official test vectors as the oracle - where to find them, how to store them with provenance, and an executed runner that checks HMAC-SHA-256 vectors from RFC 4231 on Bun and on Python's standard library
when-to-use: A standard (hash, MAC, cipher, checksum, codec, calendar or geodesy algorithm) publishes known-answer data, or an implementation claims to follow one
keywords: test vectors, known-answer test, RFC 4231, HMAC-SHA-256, Wycheproof, NIST CAVP, provenance, golden files
priority: high
related: differential.md, cross-language-harness.md, science-security-math
---

# Official test vectors

**Load when:** a published standard supplies inputs with their correct outputs.

Verified: 2026-12-17 | Sources: https://www.rfc-editor.org/rfc/rfc4231.txt (sections 4.2 and 4.3, read 2026-12-17), https://github.com/C2SP/wycheproof, https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/cavp-testing-block-cipher-modes.

---

## Why vectors beat self-made references

An official vector is an oracle written by someone else, usually reviewed by many. It cannot share your misreading of the specification. Use it first; add generated differential tests around it for the inputs it does not cover.

| Source | Content | Format | Note |
|--------|---------|--------|------|
| RFC appendices and test-vector sections | small hand-checked cases | text, hex | transcribe exactly, keep the section number |
| Project Wycheproof (C2SP) | many JSON vectors for AES-GCM, ChaCha20-Poly1305, ECDSA, EdDSA, ECDH, X25519, HKDF, HMAC, PBKDF2, RSA and invalid-input attacks | JSON + JSON schema | loadable from any language |
| NIST CAVP | validation vectors, e.g. block-cipher modes (page read 2026-12-17) | NIST response files | other algorithm families have their own pages on the same site; open the page of the algorithm before citing it |
| Standard bodies and agencies | geodesy, time, units conversion tables | PDFs, tables | cite table and edition |

Cryptographic vector files (Wycheproof, CAVP): the file-level provenance record (commit, sha256, declared count) and the complete runner with its negative control are owned by [test-vectors-crypto.md](../../science-security-math/references/test-vectors-crypto.md). This page owns the per-vector record below.

## Storing vectors

Keep each vector with the data needed to trust and re-find it: `id`, inputs, expected output, `source` URL, the section or file name, and the retrieval date. A single vector file is shared by every language's test, so a transcription error is fixed once.

```json
{ "id": "RFC 4231 4.2 Test Case 1", "key": "0b...0b", "data": "4869205468657265", "sha256": "b0344c...", "source": "https://www.rfc-editor.org/rfc/rfc4231.txt", "retrieved": "2026-12-17" }
```

## Executed example: HMAC-SHA-256 on two runtimes

The two vectors below were read from sections 4.2 and 4.3 of RFC 4231 on 2026-12-17 and are run by Bun (`node:crypto`) and by a Python standard-library script fed the same JSON. A tampered expected value must be rejected, which proves the checker can fail.

```ts
// vectors-hmac.ts
import { strict as assert } from "node:assert";
import { createHmac } from "node:crypto";

interface Vector {
  id: string;
  key: string;
  data: string;
  sha256: string;
  source: string;
  retrieved: string;
}

const SOURCE = "https://www.rfc-editor.org/rfc/rfc4231.txt";
const VECTORS: Vector[] = [
  {
    id: "RFC 4231 4.2 Test Case 1",
    key: "0b".repeat(20),
    data: "4869205468657265",
    sha256: "b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7",
    source: SOURCE,
    retrieved: "2026-12-17",
  },
  {
    id: "RFC 4231 4.3 Test Case 2",
    key: "4a656665",
    data: "7768617420646f2079612077616e7420666f72206e6f7468696e673f",
    sha256: "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843",
    source: SOURCE,
    retrieved: "2026-12-17",
  },
];

function hmacHex(v: Vector): string {
  return createHmac("sha256", Buffer.from(v.key, "hex")).update(Buffer.from(v.data, "hex")).digest("hex");
}

// Bun side.
const failed = VECTORS.filter((v) => hmacHex(v) !== v.sha256);
console.log(`bun: ${VECTORS.length - failed.length}/${VECTORS.length} vectors pass`);
assert.equal(failed.length, 0);

// Negative control: a corrupted expectation must be caught.
const first = VECTORS[0] as Vector;
const corrupted = { ...first, sha256: `0${first.sha256.slice(1)}` };
assert.notEqual(hmacHex(corrupted), corrupted.sha256);

// Python side: the same JSON on stdin, standard library only.
const proc = Bun.spawn(["python3", "-I", "check_hmac.py"], {
  stdin: new Blob([JSON.stringify(VECTORS)]),
  stdout: "pipe",
});
const [out, code] = await Promise.all([proc.stdout.text(), proc.exited]);
console.log(out.trim());
assert.equal(code, 0);
```

```python
# check_hmac.py
"""Check HMAC-SHA-256 vectors read as JSON from stdin; exit 1 on any mismatch."""
import hashlib
import hmac
import json
import sys

vectors = json.load(sys.stdin)
failed = []
for v in vectors:
    got = hmac.new(bytes.fromhex(v["key"]), bytes.fromhex(v["data"]), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(got, v["sha256"]):
        failed.append(v["id"])
print("python: %d/%d vectors pass" % (len(vectors) - len(failed), len(vectors)))
sys.exit(1 if failed else 0)
```

## Rules

- A vector transcribed by hand is checked against the source twice; a vector that fails on both runtimes is a transcription error until shown otherwise.
- Vectors prove a known algorithm; an invented construction has none (see the skill `science-security-math`): use differential and property tests and keep the label "works, attack resistance unproven".
- Compare secrets and MACs with a constant-time function (`hmac.compare_digest` in Python), not `==`.
- Report vector counts and the source of each set; never "all vectors pass" without the number.
