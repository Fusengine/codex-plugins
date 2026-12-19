# Complexity analysis and its measurement

Verified: 2026-12-17 | Sources: scaling fit executed in [templates/algorithm-with-oracle.md](templates/algorithm-with-oracle.md); bounds of named algorithms in [graphs-paths-flows.md](graphs-paths-flows.md) and [graphs-structure.md](graphs-structure.md)

## Why this matters

A stated bound is a claim. For a chosen or invented algorithm the claim is checked two ways: by reasoning (count the operations) and by measurement (fit the running time against the input size). A mismatch means a hidden cost, such as an array copy in a loop or a heap that is not a heap.

## Reasoning

| Quantity | How to state it |
|----------|-----------------|
| Time | worst case and, when different, average or amortized, in the input sizes (V, E, n, m) |
| Space | auxiliary memory beyond the input |
| Model | what one step costs: comparisons, arithmetic on machine words, big integers (cost grows with bit length) |
| Parameters | every size that appears: a graph has V and E, a DP has the table dimensions |

Amortized bounds average over a sequence (a dynamic array append is O(1) amortized, O(n) worst case for one append); say which one you mean. Do not mix a worst-case bound for one part with an average for another without saying so.

## Measuring

1. Choose sizes that double (n, 2n, 4n, ...) over at least one order of magnitude, with the other parameters tied to n (for example E = 4V).
2. Warm up once, then take the median of several runs per size (timing noise is one-sided).
3. Fit `log(time) = k log(n) + c` by least squares; k is the empirical exponent. Linear-times-log appears as k slightly above 1, quadratic as k near 2.
4. Compare k with the claimed bound and decide with a margin: the executed template asserts k below 1.6 for an O((V + E) log V) algorithm and printed 1.17 to 1.21 on the reference machine.
5. Report the machine, runtime and the sizes; a performance claim without them is not delivered.

## Limits of the fit

- Cache effects bend the curve at large sizes: a rising exponent at the top end is not necessarily a worse algorithm. Repeat with two input shapes.
- A fit cannot prove a worst case: adversarial inputs (sorted, all equal, a star graph) need their own runs.
- Constant factors decide small inputs: compare two algorithms at the sizes the application uses, not only asymptotically.

## Choosing between candidates

State the input sizes first. Prefer the simpler algorithm when the sizes are small, since it is easier to prove; the asymptotically better one pays off only past a crossover size that you measure.
