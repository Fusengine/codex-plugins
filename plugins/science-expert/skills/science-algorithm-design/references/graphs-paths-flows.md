# Graphs: shortest paths, flows, matching

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Dinic%27s_algorithm (Dinic O(V^2 E)), https://en.wikipedia.org/wiki/Edmonds%E2%80%93Karp_algorithm (Edmonds-Karp O(V E^2)), https://en.wikipedia.org/wiki/Hopcroft%E2%80%93Karp_algorithm (O(E sqrt(V)) for maximum bipartite matching), https://en.wikipedia.org/wiki/Floyd%E2%80%93Warshall_algorithm (Theta(n^3)), https://docs.python.org/3.9/library/heapq.html; Dijkstra and Bellman-Ford executed in [templates/algorithm-with-oracle.md](templates/algorithm-with-oracle.md) and [templates/graph-oracle-py.md](templates/graph-oracle-py.md)

## Why this matters

Most routing, scheduling and allocation questions are a shortest-path, flow or matching problem in disguise. Recognising the class gives a known bound and a known oracle.

## Shortest paths

| Case | Algorithm | Time | Notes |
|------|-----------|------|-------|
| Non-negative weights, one source | Dijkstra with a binary heap | O((V + E) log V) | greedy step valid only for non-negative weights |
| Negative weights, one source | Bellman-Ford | O(V E) | detects a negative cycle by one more relaxation round |
| All pairs, dense | Floyd-Warshall | O(V^3) | simple, small V |
| Unit weights | breadth-first search | O(V + E) | |
| Directed acyclic graph | relax in topological order | O(V + E) | handles negative weights |
| Goal-directed with a heuristic | A* | depends on the heuristic | optimal if the heuristic never overestimates; with a consistent heuristic no node is reopened |

Oracle pairing: Dijkstra against Bellman-Ford; A* against Dijkstra on the same graph with the heuristic set to zero.

## Maximum flow and minimum cut

| Algorithm | Time | Use |
|-----------|------|-----|
| Edmonds-Karp (shortest augmenting paths) | O(V E^2) | simplest correct implementation, oracle |
| Dinic (level graph, blocking flow) | O(V^2 E) | practical default |

The max-flow min-cut theorem gives a certificate: a flow value equal to the capacity of some cut proves optimality. After computing a flow, find the nodes reachable in the residual graph and sum the capacities of edges leaving that set: equal to the flow value, or the flow is not maximum.

## Matching

- **Bipartite maximum matching**: Hopcroft-Karp, O(E sqrt(V)); or reduce to max flow with unit capacities.
- **Assignment with costs** (minimum-cost perfect matching on a bipartite graph): a cost-minimizing assignment algorithm (Hungarian method); small cases verified against brute force over permutations.
- **General graphs**: a different algorithm family (blossom); no maintained Bun library is verified here, so write it with a brute-force oracle on at most about 10 vertices, or report "not verified".

## Libraries

Maintained NetworkX-class libraries run on Python only (needs uv, see `science-optimization-solvers` for the uv-tier conventions); graphology on npm exists but its path-finding package is slow-moving. The default here is own code with an independent oracle, because the oracle is what makes the result trusted.

## Procedure

1. Model the problem as a graph (vertices, edges, weights, directed or not) and write the model down.
2. Pick the algorithm from the tables; state its bound.
3. Implement; implement the oracle (a different algorithm or brute force).
4. Compare on seeded random small graphs with integer weights; add structured cases (empty graph, single node, disconnected, parallel edges, self-loops, equal weights).
5. Measure scaling on large inputs ([complexity.md](complexity.md)).
