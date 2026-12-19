# Inventing an algorithm that must be proven

Verified: 2026-12-17 | Sources: the invention rule of the `math-physics-expert` agent ([agent file](../../../agents/math-physics-expert.toml)); method executed in [templates/candidate-vs-bruteforce.md](templates/candidate-vs-bruteforce.md) and [templates/algorithm-with-oracle.md](templates/algorithm-with-oracle.md)

## Why this matters

The owner's rule: the agent may invent, and must prove that it works. "Prove" here means executed evidence plus a written argument, never a confident description. An invention without that is reported as "not delivered".

## What counts as proof

| Evidence | Establishes | Does not establish |
|----------|-------------|--------------------|
| Oracle comparison on seeded small inputs, with the seed and the count | no counterexample found in that space | correctness on all inputs |
| Shrunk counterexample from a failing candidate | the harness can fail (negative control) | that the fixed version is right |
| Invariant and termination argument | correctness for all inputs, if the argument is sound | that the code matches the argument |
| Scaling fit with machine and runtime | the claimed bound is plausible on tested sizes | the worst case |
| Structured edge cases (empty, single, equal, extremes) | those cases | others |

The delivery states all five and says which are missing. Correctness for all inputs requires the written argument; the oracle comparison tests that argument against the code.

## Method (oracle first)

1. **Specify** the problem in one sentence, with inputs, output and the definition of "optimal" or "correct".
2. **Write the oracle first**: the slowest obviously-correct solution (exhaustive search, direct definition). If you cannot write an oracle, you cannot test the invention: say so and stop.
3. **Write the candidate** with its claimed complexity.
4. **Search for counterexamples**: seeded random small inputs, then structured ones; shrink any failure to a minimal case ([templates/candidate-vs-bruteforce.md](templates/candidate-vs-bruteforce.md)).
5. **Fix by understanding the counterexample**, not by patching the symptom. Add the minimal counterexample to the regression suite.
6. **Argue correctness**: invariant, variant, edge cases ([correctness.md](correctness.md)).
7. **Measure complexity** against the claim ([complexity.md](complexity.md)).
8. **Compare with the known best**: a library or textbook algorithm for the same problem. If the invention is not faster or simpler on the tested sizes, say so; the known one wins by default.
9. **Hand off**: a spec (signature, invariants, tolerances, vectors) for the language expert; the reference stays here.

## Labels

- Invented cryptography, hashing or randomness: "works, attack resistance unproven" (see `science-security-math`).
- Invented numerical method: report its measured error against a high-precision reference ([science-numerics](../../science-numerics/SKILL.md)).
- Heuristic with no guarantee: label it a heuristic and report its worst observed ratio to the oracle.

## Stop conditions

A candidate that still fails after three different fixes is rewritten from its specification, not patched again. A claim without an executed proof at the end is "not delivered", not hedged.
