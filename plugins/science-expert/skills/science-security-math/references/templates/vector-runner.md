---
name: vector-runner
description: Complete Bun + TypeScript runner for Wycheproof MAC vector files - two implementations (noble, WebCrypto), a negative control, pass/fail counts and a declared-count guard
keywords: bun, typescript, wycheproof, hmac, test vectors, noble, webcrypto, conformance, negative control
---

# Template: Wycheproof vector runner (Bun + TypeScript)

## Usage

1. `bun add @noble/hashes@2.5.0`
2. Download an official file and record its provenance ([test-vectors-crypto.md](../test-vectors-crypto.md)): `curl -sO https://raw.githubusercontent.com/C2SP/wycheproof/main/testvectors_v1/hmac_sha256_test.json`
3. Save the code block as `vector-runner.ts` and run:
   - `bun vector-runner.ts hmac_sha256_test.json` (noble implementation)
   - `bun vector-runner.ts hmac_sha256_test.json --impl webcrypto` (WebCrypto implementation, cross-check)
   - `bun vector-runner.ts hmac_sha256_test.json --broken` (negative control, must exit 1)

Exit code 0 means every vector with result `valid` produced the expected tag and every `invalid` vector was rejected; `acceptable` vectors are counted and never fail. A run count different from the file's `numberOfTests` aborts with exit code 2.

Executed 2026-12-17 on Bun 1.4.5 against the real file (174 vectors, sha256 `2d201cfa...a743f`):

```
HMACSHA256 impl=noble
declared=174 run=174 pass=174 fail=0 acceptable=0            exit=0
HMACSHA256 impl=webcrypto
declared=174 run=174 pass=174 fail=0 acceptable=0            exit=0
HMACSHA256 impl=noble+broken
declared=174 run=174 pass=104 fail=70 acceptable=0           exit=1
```

## `vector-runner.ts`

```ts
// vector-runner.ts - run a Wycheproof MacTest file against an HMAC implementation.
// Usage: bun vector-runner.ts <vector-file.json> [--impl noble|webcrypto] [--broken]
// Exit code: 0 every vector behaves as its "result" field demands, 1 otherwise.
import { readFileSync } from "node:fs";
import { hmac } from "@noble/hashes/hmac.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { hexToBytes } from "@noble/hashes/utils.js";

/** Computes the full-length MAC of `msg` under `key`. */
type MacFn = (key: Uint8Array, msg: Uint8Array) => Promise<Uint8Array>;

interface MacCase {
	tcId: number;
	comment: string;
	flags: string[];
	key: string;
	msg: string;
	tag: string;
	result: "valid" | "invalid" | "acceptable";
}
interface MacGroup {
	type: string;
	tagSize: number;
	tests: MacCase[];
}
interface VectorFile {
	algorithm: string;
	numberOfTests: number;
	testGroups: MacGroup[];
}

const noble: MacFn = async (key, msg) => hmac(sha256, key, msg);

const webcrypto: MacFn = async (key, msg) => {
	// new Uint8Array(x) copies into an ArrayBuffer-backed array, which WebCrypto's BufferSource type requires
	const k = await crypto.subtle.importKey("raw", new Uint8Array(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
	return new Uint8Array(await crypto.subtle.sign("HMAC", k, new Uint8Array(msg)));
};

/** Negative control: flips one bit of the tag, so every "valid" vector must fail. */
const broken = (inner: MacFn): MacFn => async (key, msg) => {
	const tag = await inner(key, msg);
	tag[0] ^= 1;
	return tag;
};

/** Plain byte comparison (no constant-time claim: this is a test tool). */
function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
	return a.length === b.length && a.every((v, i) => v === b[i]);
}

/** Accepts a case when the verdict matches the vector's expected result. */
async function accepts(mac: MacFn, tagBits: number, c: MacCase): Promise<boolean> {
	const full = await mac(hexToBytes(c.key), hexToBytes(c.msg));
	const computed = full.slice(0, tagBits / 8);
	return sameBytes(computed, hexToBytes(c.tag));
}

async function main(): Promise<number> {
	const args = process.argv.slice(2);
	const implAt = args.indexOf("--impl");
	const implName = implAt >= 0 ? args[implAt + 1] : "noble";
	const file = args.find((a, i) => !a.startsWith("--") && i !== (implAt >= 0 ? implAt + 1 : -1));
	if (!file) throw new Error("usage: bun vector-runner.ts <vector-file.json> [--impl noble|webcrypto] [--broken]");
	let mac: MacFn = implName === "webcrypto" ? webcrypto : noble;
	if (args.includes("--broken")) mac = broken(mac);

	const vectors = JSON.parse(readFileSync(file, "utf8")) as VectorFile;
	const tally = { pass: 0, fail: 0, acceptable: 0 };
	const failures: string[] = [];
	let total = 0;
	for (const group of vectors.testGroups) {
		for (const c of group.tests) {
			total++;
			const matches = await accepts(mac, group.tagSize, c);
			if (c.result === "acceptable") tally.acceptable++;
			else if (matches === (c.result === "valid")) tally.pass++;
			else {
				tally.fail++;
				failures.push(`tcId ${c.tcId} (${c.result}): ${c.comment}`);
			}
		}
	}
	console.log(`${vectors.algorithm} impl=${implName}${args.includes("--broken") ? "+broken" : ""}`);
	console.log(`declared=${vectors.numberOfTests} run=${total} pass=${tally.pass} fail=${tally.fail} acceptable=${tally.acceptable}`);
	for (const f of failures.slice(0, 5)) console.log(`FAIL ${f}`);
	if (total !== vectors.numberOfTests) throw new Error("vector count mismatch: file truncated or schema changed");
	return tally.fail === 0 ? 0 : 1;
}

main().then((code) => process.exit(code), (e) => { console.error(String(e)); process.exit(2); });
```

## Adapting

- Another HMAC hash: change the `hmac(sha256, ...)` call and the WebCrypto `hash` name together, and use the matching file (`hmac_sha384_test.json`, ...).
- Another primitive (HKDF, AEAD, signatures): keep the tally and the declared-count guard, change the per-case function and the field names from the file's own schema.
- Keep the negative control: a runner whose `--broken` mode still exits 0 is not testing anything.
