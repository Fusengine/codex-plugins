# Template: exact optimization of small problems with the Python standard library

Verified: 2026-12-17 | Sources: textbook dynamic programming (0/1 knapsack, assignment by bitmask DP); no package. Python 3.9.6.

Runtime: `python3 -I exact_small.py`, standard library only, valid on Python 3.9. Executed 2026-12-17 (output below). Use when Bun and a solver are not an option, or as the independent oracle for a solver result.

What it proves: a knapsack DP and an assignment bitmask DP both equal exhaustive search on 2000 and 500 seeded random instances, so they can serve as oracles for a solver; and the chosen items are re-checked against the original capacity.

```python
"""Exact small-scale optimization (knapsack, assignment) proven against exhaustive search."""
import itertools
import random

SEED = 20261217


def knapsack(values, weights, cap):
    """0/1 knapsack by DP over capacity; returns (best value, chosen indices)."""
    n = len(values)
    best = [[0] * (cap + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for c in range(cap + 1):
            best[i][c] = best[i - 1][c]
            if weights[i - 1] <= c:
                best[i][c] = max(best[i][c], best[i - 1][c - weights[i - 1]] + values[i - 1])
    chosen, c = [], cap
    for i in range(n, 0, -1):
        if best[i][c] != best[i - 1][c]:
            chosen.append(i - 1)
            c -= weights[i - 1]
    return best[n][cap], sorted(chosen)


def knapsack_brute(values, weights, cap):
    """Exhaustive oracle over all 2^n subsets."""
    n = len(values)
    top = 0
    for mask in range(1 << n):
        w = sum(weights[i] for i in range(n) if mask >> i & 1)
        if w <= cap:
            top = max(top, sum(values[i] for i in range(n) if mask >> i & 1))
    return top


def assign(cost):
    """Minimum-cost assignment of n workers to n jobs by DP over job subsets, O(2^n n)."""
    n = len(cost)
    inf = float("inf")
    dp = [inf] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] == inf:
            continue
        worker = bin(mask).count("1")
        if worker == n:
            continue
        for job in range(n):
            if not mask >> job & 1:
                nxt = mask | 1 << job
                dp[nxt] = min(dp[nxt], dp[mask] + cost[worker][job])
    return dp[(1 << n) - 1]


def assign_brute(cost):
    """Exhaustive oracle over all permutations."""
    n = len(cost)
    return min(sum(cost[i][p[i]] for i in range(n)) for p in itertools.permutations(range(n)))


rnd = random.Random(SEED)
bad_k = 0
for _ in range(2000):
    n = rnd.randint(1, 10)
    values = [rnd.randint(1, 30) for _ in range(n)]
    weights = [rnd.randint(1, 12) for _ in range(n)]
    cap = rnd.randint(0, 40)
    value, items = knapsack(values, weights, cap)
    same_value = value == knapsack_brute(values, weights, cap)
    consistent = sum(values[i] for i in items) == value and sum(weights[i] for i in items) <= cap
    bad_k += not (same_value and consistent)
print(f"knapsack: 2000 instances, seed {SEED}, mismatches {bad_k}")

bad_a = 0
for _ in range(500):
    n = rnd.randint(1, 6)
    cost = [[rnd.randint(1, 50) for _ in range(n)] for _ in range(n)]
    bad_a += assign(cost) != assign_brute(cost)
print(f"assignment: 500 instances, mismatches {bad_a}")

ok = bad_k == 0 and bad_a == 0
print("PASS" if ok else "FAIL")
raise SystemExit(0 if ok else 1)
```

## Executed output (Python 3.9.6, 2026-12-17)

```text
knapsack: 2000 instances, seed 20261217, mismatches 0
assignment: 500 instances, mismatches 0
PASS
```

## Notes

- Both DPs are exact but pseudo-polynomial (knapsack) or exponential (assignment, O(2^n n)); beyond the sizes above use a solver and keep these as oracles on small instances.
- Integer data keeps equality exact; with float costs compare within a tolerance and say which.
