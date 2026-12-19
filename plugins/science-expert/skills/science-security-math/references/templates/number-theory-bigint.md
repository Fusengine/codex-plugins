---
name: number-theory-bigint
description: Complete Bun + TypeScript module - modPow, extended Euclid, modular inverse, CRT and Miller-Rabin on bigint, with differential checks against trial division
keywords: bun, typescript, bigint, modular exponentiation, modular inverse, CRT, Miller-Rabin, primality
---

# Template: number theory on bigint (Bun + TypeScript)

## Usage

No dependency. Save the code block as `number-theory.ts` and run `bun number-theory.ts`; import the exported functions from other scripts. Exit code 0 means every check passed.

Executed 2026-12-17 on Bun 1.4.5: nine checks pass (output below the code). Reading guide: [number-theory.md](../number-theory.md). The code is variable-time bigint arithmetic: for computing and checking, not for private-key operations ([constant-time.md](../constant-time.md)).

## `number-theory.ts`

```ts
// number-theory.ts - bigint modular arithmetic with self-checks against independent references.
// Usage: bun number-theory.ts      (exit 0 = every check passed)

/** Square-and-multiply modular exponentiation: base^exp mod m, for exp >= 0 and m > 0. */
export function modPow(base: bigint, exp: bigint, m: bigint): bigint {
	let result = 1n;
	let b = ((base % m) + m) % m;
	for (let e = exp; e > 0n; e >>= 1n) {
		if (e & 1n) result = (result * b) % m;
		b = (b * b) % m;
	}
	return result % m;
}

/** Extended Euclid: returns [g, x, y] with a*x + b*y = g = gcd(a, b). */
export function egcd(a: bigint, b: bigint): [bigint, bigint, bigint] {
	if (b === 0n) return [a, 1n, 0n];
	const [g, x, y] = egcd(b, a % b);
	return [g, y, x - (a / b) * y];
}

/** Modular inverse of a modulo m, or null when gcd(a, m) is not 1. */
export function modInv(a: bigint, m: bigint): bigint | null {
	const [g, x] = egcd(((a % m) + m) % m, m);
	return g === 1n ? ((x % m) + m) % m : null;
}

/** Chinese remainder theorem for pairwise coprime moduli; returns x in [0, product). */
export function crt(residues: bigint[], moduli: bigint[]): bigint {
	const product = moduli.reduce((a, b) => a * b, 1n);
	let x = 0n;
	residues.forEach((r, i) => {
		const part = product / moduli[i];
		const inv = modInv(part, moduli[i]);
		if (inv === null) throw new Error("moduli are not pairwise coprime");
		x += r * part * inv;
	});
	return ((x % product) + product) % product;
}

const SMALL_PRIMES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];

/** Miller-Rabin with the first 12 primes as bases. A "false" is certain; a "true" is a proof only where the bases are known to suffice. */
export function isProbablePrime(n: bigint): boolean {
	if (n < 2n) return false;
	for (const p of SMALL_PRIMES) {
		if (n === p) return true;
		if (n % p === 0n) return false;
	}
	let d = n - 1n;
	let s = 0;
	while ((d & 1n) === 0n) {
		d >>= 1n;
		s++;
	}
	return SMALL_PRIMES.every((a) => {
		let x = modPow(a, d, n);
		if (x === 1n || x === n - 1n) return true;
		for (let r = 1; r < s; r++) {
			x = (x * x) % n;
			if (x === n - 1n) return true;
		}
		return false;
	});
}

function trialDivisionIsPrime(n: number): boolean {
	if (n < 2) return false;
	for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
	return true;
}

const failures: string[] = [];
function check(name: string, ok: boolean): void {
	console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
	if (!ok) failures.push(name);
}

if (import.meta.main) {
	let mismatches = 0;
	for (let n = 0; n <= 200000; n++) if (isProbablePrime(BigInt(n)) !== trialDivisionIsPrime(n)) mismatches++;
	check("Miller-Rabin equals trial division for every n in 0..200000", mismatches === 0);
	check("3215031751 (strong pseudoprime to bases 2,3,5,7) is rejected", !isProbablePrime(3215031751n));
	check("2^61 - 1 is prime", isProbablePrime(2n ** 61n - 1n));
	check("2^67 - 1 is composite (Cole, 1903)", !isProbablePrime(2n ** 67n - 1n));
	check("Fermat: 2^(p-1) mod p = 1 for p = 2^61 - 1", modPow(2n, 2n ** 61n - 2n, 2n ** 61n - 1n) === 1n);
	check("modPow equals naive product for small cases", modPow(7n, 13n, 11n) === 7n ** 13n % 11n);
	const inv = modInv(3n, 11n);
	check("3 * inverse = 1 mod 11", inv !== null && (3n * inv) % 11n === 1n);
	check("no inverse when gcd > 1 (6 mod 9)", modInv(6n, 9n) === null);
	const x = crt([2n, 3n, 2n], [3n, 5n, 7n]);
	check("CRT classic case x = 23", x === 23n);
	console.log("Primality verdicts above are certain only for composites; 'prime' for large n is probabilistic.");
	process.exit(failures.length === 0 ? 0 : 1);
}
```

## Expected output

```
PASS Miller-Rabin equals trial division for every n in 0..200000
PASS 3215031751 (strong pseudoprime to bases 2,3,5,7) is rejected
PASS 2^61 - 1 is prime
PASS 2^67 - 1 is composite (Cole, 1903)
PASS Fermat: 2^(p-1) mod p = 1 for p = 2^61 - 1
PASS modPow equals naive product for small cases
PASS 3 * inverse = 1 mod 11
PASS no inverse when gcd > 1 (6 mod 9)
PASS CRT classic case x = 23
Primality verdicts above are certain only for composites; 'prime' for large n is probabilistic.
```

## Adapting

- For a primality verdict that matters on large inputs, add random bases and keep the exhaustive small-range comparison as a regression test.
- `modPow` with a negative exponent is out of contract: compute `modInv` first, then power.
