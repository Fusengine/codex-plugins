# Template: candidate algorithm vs brute-force oracle with counterexample shrinking (Bun + TypeScript)

Verified: 2026-12-17 | Sources: no package, no network; the coin-change problem and its greedy failure are textbook material, shown here by execution. Bun 1.4.5.

Runtime: `bun run candidate-oracle.ts`, zero dependencies. Executed 2026-12-17 (output below).

What it proves: the method for inventing or choosing an algorithm. A plausible candidate (greedy) is run against an exhaustive oracle on small inputs; the harness finds a counterexample and shrinks it to a minimal failing case; a corrected candidate (dynamic programming) then survives the same trials. A harness that cannot fail proves nothing, so the failing candidate is part of the template.

```ts
// candidate-oracle.ts: candidate vs oracle, counterexample search, shrinking
function rng(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

type Input = { coins: number[]; amount: number };

/** Problem: fewest coins summing to amount (unlimited supply); Infinity when impossible. */
function oracle({ coins, amount }: Input): number {
	// exhaustive search over counts: exponential, fine for tiny inputs
	let best = Infinity;
	const go = (i: number, left: number, used: number): void => {
		if (used >= best) return;
		if (left === 0) { best = used; return; }
		if (i === coins.length) return;
		for (let k = Math.floor(left / coins[i]); k >= 0; k--) go(i + 1, left - k * coins[i], used + k);
	};
	go(0, amount, 0);
	return best;
}

/** Candidate 1: largest coin first. Plausible, fast, and wrong for some coin systems. */
function greedy({ coins, amount }: Input): number {
	let left = amount, used = 0;
	for (const c of [...coins].sort((a, b) => b - a)) { used += Math.floor(left / c); left %= c; }
	return left === 0 ? used : Infinity;
}

/** Candidate 2: dynamic programming, O(amount * coins). */
function dp({ coins, amount }: Input): number {
	const best = new Array<number>(amount + 1).fill(Infinity);
	best[0] = 0;
	for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
	return best[amount];
}

function gen(r: () => number): Input {
	const k = 1 + Math.floor(r() * 4);
	const coins = [...new Set(Array.from({ length: k }, () => 1 + Math.floor(r() * 12)))];
	return { coins, amount: Math.floor(r() * 40) };
}

/** Shrink a failing input: drop coins, then lower the amount, while it still fails. */
function shrink(bad: Input, fails: (i: Input) => boolean): Input {
	let cur = bad, moved = true;
	while (moved) {
		moved = false;
		for (let i = 0; i < cur.coins.length && !moved; i++) {
			const c = { coins: cur.coins.filter((_, j) => j !== i), amount: cur.amount };
			if (c.coins.length > 0 && fails(c)) { cur = c; moved = true; }
		}
		if (!moved && cur.amount > 0 && fails({ coins: cur.coins, amount: cur.amount - 1 })) {
			cur = { coins: cur.coins, amount: cur.amount - 1 }; moved = true;
		}
	}
	return cur;
}

/** Run trials; return the shrunk counterexample, or null when the candidate agrees with the oracle. */
function search(candidate: (i: Input) => number, seed: number, trials: number): Input | null {
	const r = rng(seed);
	const fails = (i: Input) => candidate(i) !== oracle(i);
	for (let t = 0; t < trials; t++) {
		const input = gen(r);
		if (fails(input)) return shrink(input, fails);
	}
	return null;
}

const SEED = 20261217, TRIALS = 5000;
const g = search(greedy, SEED, TRIALS);
const d = search(dp, SEED, TRIALS);
console.log(`greedy: ${g ? `COUNTEREXAMPLE ${JSON.stringify(g)} greedy=${greedy(g)} oracle=${oracle(g)}` : "no counterexample"}`);
console.log(`dp:     ${d ? `COUNTEREXAMPLE ${JSON.stringify(d)}` : `agrees with the oracle on ${TRIALS} inputs (seed ${SEED})`}`);
const ok = g !== null && d === null;
console.log(ok ? "PASS (harness can fail; corrected candidate survives)" : "FAIL");
if (!ok) process.exit(1);
```

## Executed output (bun 1.4.5, 2026-12-17)

```text
greedy: COUNTEREXAMPLE {"coins":[8,9],"amount":32} greedy=Infinity oracle=4
dp:     agrees with the oracle on 5000 inputs (seed 20261217)
PASS (harness can fail; corrected candidate survives)
```

## Notes

- Agreement on random small inputs is evidence, not proof: add an invariant argument ([../correctness.md](../correctness.md)) for a claim of general correctness.
- The shrinker is problem-specific; for arrays and strings a delete-one-element loop like this one is usually enough.
- Keep the counterexample as a regression test next to the fixed algorithm.
