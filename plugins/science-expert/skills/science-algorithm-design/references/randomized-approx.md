# Randomized and approximation algorithms

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Vertex_cover (factor-2 approximation: take both endpoints of the edges of a greedily found maximal matching), https://en.wikipedia.org/wiki/Quickselect (random pivots make the quadratic worst case very unlikely; good pivots give linear time)
## Why this matters

A randomized algorithm trades certainty for speed or simplicity; an approximation algorithm trades optimality for polynomial time. Both come with a guarantee, and the guarantee is what you test.

## Randomized

| Kind | Guarantee | Test |
|------|-----------|------|
| Las Vegas (always correct, random running time) | expected time | correctness against an oracle on every run; measure the distribution of running times over many seeds |
| Monte Carlo (fixed time, may be wrong) | error probability at most p | run N independent trials, compare the failure count with the bound using a binomial interval ([science-statistics-forecasting](../../science-statistics-forecasting/SKILL.md)) |

- **Seed everything and report the seed.** A failing run must replay (`random.Random(seed)` in Python; a seeded PRNG such as the mulberry32 in the templates in Bun).
- **Separate the algorithm's randomness from the test's.** The algorithm takes its generator as a parameter, so the test can fix it.
- **Do not use a statistical test as a proof.** A Monte Carlo bound is proven analytically; the simulation only checks the proof against the code.

## Approximation

An algorithm has approximation ratio r if it returns a solution within a factor r of the optimum on every input. Example: the vertex-cover construction cited above has ratio 2, because any cover must contain at least one endpoint of each matching edge, and the construction takes two.

How to test a ratio:

1. Compute the exact optimum by brute force on small inputs (at most about 12 vertices).
2. Run the approximation on the same inputs and record `value / optimum` (or its inverse for maximization).
3. Assert the worst observed ratio is at most the claimed r, and report the worst case found. Small inputs rarely hit the worst case: add constructed tight examples (a perfect matching graph for vertex cover).
4. For large inputs the optimum is unknown: compare with a lower bound (a maximal matching size for vertex cover) and report the ratio to the bound, labelled as such.

## Invented randomized or approximate schemes

Same obligations as any invented algorithm ([inventing-algorithms.md](inventing-algorithms.md)): the claim (probability or ratio) is written before the code, tested against an oracle, and reported with seeds and counts. A claim that cannot be tested is "not delivered".

## Not verified

The ratio proof sketch above is textbook reasoning, checked against the cited page's statement but not machine-verified; the tight-example claim should be run before being cited.
