---
name: science-algorithm-design
description: Use when designing or choosing an algorithm - complexity analysis, data structures, graphs (shortest paths, flows, matching, spanning trees, connectivity, topological order), dynamic programming, randomized and approximation algorithms, correctness arguments (invariants, termination) - or when inventing a new algorithm that must be proven by executed code against a brute-force or independent oracle. Written for Bun + TypeScript and the Python standard library (heapq, graphlib), no NetworkX-class library needed. Not for continuous optimization and solvers (science-optimization-solvers) or numerical stability (science-numerics).
---

<objective>
Covers choosing and proving an algorithm: stating its complexity and checking it by
measurement, arguing correctness with invariants, picking the classic method for graph,
dynamic-programming, randomized and approximation problems, and inventing a new algorithm
under the owner's rule: it may be invented, and it must be proven to work by executed code.
Not covered: continuous optimization and solvers (science-optimization-solvers), floating-point
stability (science-numerics), production code in another language (handoff through the lead).
</objective>

# Algorithm design and proof

## Agent Workflow (mandatory)

Before designing, run in parallel (one `spawn_agent` call each when the agent has the tool, otherwise do them yourself):

1. **explore-codebase** - find existing algorithms, data structures, tests, input size expectations
2. **research-expert** - confirm the best-known algorithm and its bound for this problem from an official or textbook source
3. **mcp__context7__query-docs** - confirm any library API you decide to use

Then `command -v bun python3 uv` (skill `science-compute-verify`) and take the first route that covers the task. After writing code, run **sniper**.

---

## Overview

| Problem | Classic algorithm | Bound | Oracle |
|---------|-------------------|-------|--------|
| Shortest path, non-negative weights | Dijkstra + binary heap | O((V + E) log V) | Bellman-Ford |
| Shortest path, negative weights | Bellman-Ford | O(V E) | brute force on tiny graphs |
| Max flow | Dinic (Edmonds-Karp as oracle) | O(V^2 E) (O(V E^2)) | min-cut certificate |
| Bipartite matching | Hopcroft-Karp | O(E sqrt(V)) | brute force over assignments |
| Minimum spanning tree | Kruskal, Prim | O(E log E), O(E log V) | brute force on at most 6 vertices |
| Strong components | Tarjan | O(V + E) | repeated reachability |
| Optimization over choices | dynamic programming | states x work per state | exhaustive search |
| Hard optimization | approximation with a ratio | polynomial | exact optimum on small inputs |

---

## Critical Rules

1. **Library first, own code with an oracle second** - a maintained, verified library wins; when none is verified for the runtime (true for graphs on Bun), write the algorithm and an independent oracle.
2. **Every algorithm comes with an oracle** - a different algorithm or exhaustive search, compared on seeded small inputs; no oracle means "not verified".
3. **Show the harness can fail** - include a candidate known to be wrong and watch the oracle catch it ([candidate-vs-bruteforce.md](references/templates/candidate-vs-bruteforce.md)).
4. **State complexity and measure it** - fit the running time on doubling sizes; report machine, runtime and exponent.
5. **Invention allowed, delivery needs executed proof** - spec, oracle, counterexample search, invariant argument, scaling fit; otherwise "not delivered" ([inventing-algorithms.md](references/inventing-algorithms.md)).
6. **Seeds and counts in every result** - a failure must replay.
7. **Scope** - requests are handled within OpenAI's Usage Policies (https://openai.com/policies/usage-policies/).

---

## Architecture

```
scratch/compute/<algo>.ts        # reference + oracle + seeded comparison, bun run
scratch/compute/<algo>.py        # same with the standard library, python3 -I
handoff spec                     # signature, invariants, tolerances, vectors, for the language expert
```

---

## Versions

Pinned versions:

```yaml
bun: "1.4.5 (route A, executed here)"
python: "3.9.6 stdlib: heapq, graphlib, random (route B, executed here)"
graphology: "0.26.0 (2025-01-26; npm, slow-moving; not used: own code with an oracle is the default)"
networkx: "3.7 (2026-09-21; optional uv tier, needs Python >=3.12, not executed here)"
```

---

## Reference Guide

### Concepts

| Topic | Reference | When to Consult |
|-------|-----------|-----------------|
| **Complexity** | [complexity.md](references/complexity.md) | stating or measuring a bound |
| **Correctness** | [correctness.md](references/correctness.md) | invariants, termination, when a sketch suffices |
| **Paths, flows, matching** | [graphs-paths-flows.md](references/graphs-paths-flows.md) | routing, allocation, cuts |
| **Structure** | [graphs-structure.md](references/graphs-structure.md) | spanning trees, components, ordering, cycles |
| **Dynamic programming** | [dynamic-programming.md](references/dynamic-programming.md) | state design, memory reduction |
| **Randomized / approximate** | [randomized-approx.md](references/randomized-approx.md) | guarantees, ratios, seeds |
| **Inventing** | [inventing-algorithms.md](references/inventing-algorithms.md) | any new algorithm |

### Templates

| Template | When to Use |
|----------|-------------|
| [algorithm-with-oracle.md](references/templates/algorithm-with-oracle.md) | reference algorithm + independent oracle + negative control + scaling fit (Bun) |
| [candidate-vs-bruteforce.md](references/templates/candidate-vs-bruteforce.md) | counterexample search with shrinking (Bun) |
| [graph-oracle-py.md](references/templates/graph-oracle-py.md) | heapq / graphlib graph proofs (`python3`) |

---

## Quick Reference

```bash
command -v bun python3 uv                     # which routes exist
bun run dijkstra-oracle.ts                    # route A, zero dependencies
python3 -I graph_oracle.py                    # route B, standard library
```

---

## Best Practices

### DO
- Use integer weights in comparisons so equality is exact
- Keep the minimal counterexample as a regression test
- Compare the invented algorithm with the best known one and say which wins

### DON'T
- Trust a greedy rule without an exhaustive oracle on small inputs
- Claim a bound without a measurement and a reason
- Deliver an invention whose oracle you could not write

---

## Related skills

- science-compute-verify
- science-differential-testing
- science-numerics
- science-optimization-solvers
- science-security-math
- $typescript-expert:ts-runtime-bun
