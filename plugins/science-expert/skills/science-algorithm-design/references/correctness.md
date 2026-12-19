# Correctness arguments

Verified: 2026-12-17 | Sources: counterexample search executed in [templates/candidate-vs-bruteforce.md](templates/candidate-vs-bruteforce.md); textbook method (loop invariants), no external figure

## Why this matters

Tests show the cases you thought of. An argument covers all inputs. The two work together: the argument says why it should hold, the oracle comparison tries to refute it on many inputs.

## The three obligations

| Obligation | Question | Example (Dijkstra) |
|------------|----------|--------------------|
| Initialization | does the invariant hold before the loop? | source has distance 0, all others infinity: the settled set is empty |
| Maintenance | if it holds before an iteration, does it hold after? | the node popped with the smallest key has its final distance, because every other path to it passes through an unsettled node whose key is not smaller and edge weights are non-negative |
| Termination | does the loop end, and does the invariant give the result? | every node is pushed at most once per relaxation; when the heap is empty all reachable nodes are settled |

The "because" in the maintenance step is where the assumption lives: remove non-negative weights and the step fails. The executed negative control shows it: an oracle exposes the algorithm on graphs with negative edges.

## Writing an invariant

1. Say what is true at the top of every iteration, in terms of the variables.
2. Find the variant: a quantity that strictly decreases and is bounded below (nodes left, interval length), which gives termination.
3. Check the four edge cases: empty input, one element, all equal, maximum size.
4. For recursion, state the contract of the call (inputs, outputs, precondition) and induct on size.

## When a sketch is enough

| Situation | Enough |
|-----------|--------|
| Standard algorithm from a library or textbook, used as documented | cite it, test it against an oracle |
| Standard algorithm with a change (new tie-break, new data structure) | invariant sketch for the change plus differential test |
| Invented algorithm | written invariant, termination argument, oracle comparison with shrinking, scaling fit |
| Safety-critical claim | formal proof or a proof assistant: say it is outside this skill and mark the claim "not delivered" |

## Common faults

- Off-by-one at interval ends: test lengths 0, 1, 2.
- Mutating the input while iterating over it.
- Ties: state which element wins and test an input made of equal elements.
- Integer overflow in other languages: the handoff spec states the range.
- Floating-point equality used as a loop condition: use a tolerance or integers.
