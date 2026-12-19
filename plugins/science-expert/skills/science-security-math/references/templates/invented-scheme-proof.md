---
name: invented-scheme-proof
description: Complete bun:test + fast-check proof for an invented construction built from vetted primitives - round trip, tamper rejection, wrong key/nonce/aad, bit balance, and the label
keywords: bun test, fast-check, property-based, invented scheme, encrypt-then-MAC, HKDF, HMAC, mutation control
---

# Template: functional proof of an invented scheme (bun:test + fast-check)

## Usage

1. `bun add @noble/hashes@2.5.0 fast-check@5.0.0`
2. Save the code block as `invented-scheme.test.ts` and run `bun test invented-scheme.test.ts`.

The scheme ("invented-box") is deliberately invented for this template: HKDF-SHA256 splits a master key, HMAC-SHA256 in counter mode makes a keystream, and an HMAC tag over nonce, associated data and ciphertext is appended (encrypt-then-MAC). Only the composition is new; the primitives are vetted. The tests prove functional correctness. They prove nothing about attack resistance, hence the label **works, attack resistance unproven**; real data deserves a vetted AEAD instead ([invented-schemes.md](../invented-schemes.md)).

Executed 2026-12-17 on Bun 1.4.5:

```
 5 pass
 0 fail
 1902 expect() calls
```

Mutation control: with the tag-check line deleted, the tamper test and the wrong-key/nonce/aad test fail (3 pass, 2 fail), so the tests do detect a missing authentication check.

Note: fast-check 5.0.0 has no default export; use `import * as fc from "fast-check"` (the default import failed under Bun with "Missing 'default' export").

## `invented-scheme.test.ts`

```ts
// invented-scheme.test.ts - functional proof for an INVENTED construction built from vetted primitives.
// Usage: bun test invented-scheme.test.ts
// Label for anything this scheme protects: "works, attack resistance unproven".
import { expect, test } from "bun:test";
import * as fc from "fast-check";
import { hkdf } from "@noble/hashes/hkdf.js";
import { hmac } from "@noble/hashes/hmac.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { concatBytes } from "@noble/hashes/utils.js";

export const LABEL = "works, attack resistance unproven";
const TAG_LEN = 32;

/** Invented: HMAC-SHA256 in counter mode as a keystream, then encrypt-then-MAC over nonce, aad and ciphertext. */
function keys(master: Uint8Array): { enc: Uint8Array; mac: Uint8Array } {
	const okm = hkdf(sha256, master, undefined, new TextEncoder().encode("invented-box v1"), 64);
	return { enc: okm.slice(0, 32), mac: okm.slice(32) };
}

function keystream(enc: Uint8Array, nonce: Uint8Array, length: number): Uint8Array {
	const blocks: Uint8Array[] = [];
	for (let counter = 0; blocks.length * 32 < length; counter++) {
		blocks.push(hmac(sha256, enc, concatBytes(nonce, new Uint8Array(new Uint32Array([counter]).buffer))));
	}
	return concatBytes(...blocks).slice(0, length);
}

function tagOf(mac: Uint8Array, nonce: Uint8Array, aad: Uint8Array, ct: Uint8Array): Uint8Array {
	const lengths = new Uint8Array(new Uint32Array([aad.length, ct.length]).buffer);
	return hmac(sha256, mac, concatBytes(nonce, lengths, aad, ct));
}

/** Plain comparison; no constant-time claim is made here (see the constant-time reference). */
function same(a: Uint8Array, b: Uint8Array): boolean {
	return a.length === b.length && a.every((v, i) => v === b[i]);
}

export function seal(master: Uint8Array, nonce: Uint8Array, aad: Uint8Array, plain: Uint8Array): Uint8Array {
	const k = keys(master);
	const ks = keystream(k.enc, nonce, plain.length);
	const ct = plain.map((b, i) => b ^ ks[i]);
	return concatBytes(ct, tagOf(k.mac, nonce, aad, ct));
}

export function open(master: Uint8Array, nonce: Uint8Array, aad: Uint8Array, sealed: Uint8Array): Uint8Array | null {
	if (sealed.length < TAG_LEN) return null;
	const k = keys(master);
	const ct = sealed.slice(0, sealed.length - TAG_LEN);
	if (!same(tagOf(k.mac, nonce, aad, ct), sealed.slice(sealed.length - TAG_LEN))) return null;
	const ks = keystream(k.enc, nonce, ct.length);
	return ct.map((b, i) => b ^ ks[i]);
}

const bytes = (min: number, max: number) => fc.uint8Array({ minLength: min, maxLength: max });
const key = bytes(32, 32);
const nonce = bytes(16, 16);

test("round trip: open(seal(m)) = m for any key, nonce, aad, message", () => {
	fc.assert(fc.property(key, nonce, bytes(0, 40), bytes(0, 300), (k, n, a, m) => {
		expect(open(k, n, a, seal(k, n, a, m))).toEqual(m);
	}), { numRuns: 500, seed: 20261217 });
});

test("tamper: flipping any single bit of the sealed output is rejected", () => {
	fc.assert(fc.property(key, nonce, bytes(1, 100), fc.nat(), fc.nat(7), (k, n, m, at, bit) => {
		const sealed = seal(k, n, new Uint8Array(0), m).slice();
		sealed[at % sealed.length] ^= 1 << bit;
		expect(open(k, n, new Uint8Array(0), sealed)).toBeNull();
	}), { numRuns: 500, seed: 20261217 });
});

test("wrong key, wrong nonce or wrong aad is rejected", () => {
	fc.assert(fc.property(key, key, nonce, nonce, bytes(1, 60), (k1, k2, n1, n2, m) => {
		fc.pre(!same(k1, k2) && !same(n1, n2));
		const s = seal(k1, n1, new Uint8Array([1]), m);
		expect(open(k2, n1, new Uint8Array([1]), s)).toBeNull();
		expect(open(k1, n2, new Uint8Array([1]), s)).toBeNull();
		expect(open(k1, n1, new Uint8Array([2]), s)).toBeNull();
	}), { numRuns: 300, seed: 20261217 });
});

test("sanity: ciphertext bits are balanced for a zero message (not a security proof)", () => {
	const ct = seal(new Uint8Array(32).fill(1), new Uint8Array(16).fill(2), new Uint8Array(0), new Uint8Array(12500)).slice(0, 12500);
	const ones = ct.reduce((s, b) => s + b.toString(2).split("1").length - 1, 0);
	const sigma = Math.sqrt(100000 * 0.25);
	expect(Math.abs(ones - 50000)).toBeLessThan(5 * sigma);
});

test("label is attached to the claim", () => {
	expect(LABEL).toBe("works, attack resistance unproven");
});
```

## Adapting

- Replace `keys`, `keystream`, `tagOf` with your invented composition; keep the five tests and add one per intended property.
- Raise `numRuns` for a stronger run; keep the seed printed in the report.
- After any change, repeat the mutation control (delete the tag check, expect failures).
