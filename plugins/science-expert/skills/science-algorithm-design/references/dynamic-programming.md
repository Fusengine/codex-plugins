# Dynamic programming

Verified: 2026-12-17 | Sources: DP candidate vs exhaustive oracle executed in [templates/candidate-vs-bruteforce.md](templates/candidate-vs-bruteforce.md); method is textbook, no external figure

## Why this matters

When a problem has overlapping subproblems and optimal substructure, a greedy rule is tempting and often wrong. The executed template shows it: for coins {8, 9} and amount 32 the greedy rule cannot form the amount while four coins of 8 can. Dynamic programming explores all choices without repeating work, and it is easy to oracle-check.

## Designing the state

1. **Define the subproblem in words**: "best[a] = fewest coins summing to exactly a". If you cannot say it in one sentence the state is wrong.
2. **Write the recurrence** with the base cases: best[0] = 0; best[a] = min over coins c <= a of best[a - c] + 1.
3. **Order the evaluation** so every dependency is computed first (increasing a here).
4. **Complexity** = number of states times work per state (O(amount x coins)).
5. **Reconstruct the solution** by storing the choice per state, not by guessing afterwards.

## Memory reduction

| Pattern | Reduction |
|---------|-----------|
| Row i depends only on row i-1 | keep two rows, or one row updated in the right direction |
| 0/1 knapsack on one array | iterate capacity downwards so an item is used once |
| Unbounded knapsack on one array | iterate capacity upwards so an item may repeat |
| Only the value is needed, not the path | drop the choice table |

Keep the full table in the reference implementation; reduce memory only in the optimized version and compare the two.

## Pitfalls

- **Greedy by habit**: always oracle-check a greedy rule on small inputs before using it.
- **Infinity arithmetic**: `Infinity + 1` is fine in JavaScript and Python floats; with integer sentinels pick a bound larger than any real answer and assert it is never reached.
- **Numeric size**: a DP over a value range (amount, capacity) is pseudo-polynomial: it is slow when the number is huge even if the input is short.
- **Floating-point states**: do not index tables by floats; scale to integers and state the scale.

## Oracles

| DP | Oracle |
|----|--------|
| coin change, knapsack, subset sum | exhaustive search over counts or subsets, inputs of at most about 15 items |
| edit distance, longest common subsequence | brute force over alignments for strings of length at most 6 |
| shortest path on a DAG | Bellman-Ford |
