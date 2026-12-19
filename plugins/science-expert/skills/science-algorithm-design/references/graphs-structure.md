# Graphs: spanning trees, components, order, cycles

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Kruskal%27s_algorithm (greedy, sorting and a disjoint-set structure, time dominated by sorting the edges), https://en.wikipedia.org/wiki/Prim%27s_algorithm (binary heap + adjacency list O(E log V); adjacency matrix O(V^2)), https://en.wikipedia.org/wiki/Tarjan%27s_strongly_connected_components_algorithm (linear time), https://docs.python.org/3.9/library/graphlib.html (`TopologicalSorter`, cycle error); Kruskal vs brute force and topological order executed in [templates/graph-oracle-py.md](templates/graph-oracle-py.md)

## Why this matters

Dependency ordering, network design, reachability and cycle detection all reduce to the structural problems below. All are linear or near-linear, so the cost is rarely the issue: correctness on edge cases is.

## Problems and methods

| Problem | Method | Time | Oracle |
|---------|--------|------|--------|
| Minimum spanning tree / forest | Kruskal (sort edges, union-find) | O(E log E), dominated by sorting | brute force over edge subsets on at most 6 vertices |
| Minimum spanning tree, dense | Prim, adjacency matrix | O(V^2) | same |
| Minimum spanning tree, sparse | Prim, binary heap | O(E log V) | Kruskal (independent) |
| Connected components (undirected) | union-find or BFS | near O(V + E) | repeated BFS |
| Strongly connected components | Tarjan (also Kosaraju) | O(V + E) | transitive closure by repeated reachability |
| Topological order | Kahn's algorithm or DFS | O(V + E) | check every edge goes forward in the order |
| Cycle detection | DFS colouring, or the topological sort failing | O(V + E) | brute-force path search on small graphs |
| Bipartiteness | BFS two-colouring | O(V + E) | brute force over 2^V colourings, V small |

## Rules

- **A topological order is not unique.** Test the property (every edge goes forward), never equality with one expected list.
- **Report the cycle.** A scheduler that silently drops a cyclic dependency is wrong; `graphlib.TopologicalSorter` raises `CycleError` (executed in the template) and the Bun code must do the same explicitly.
- **Spanning tree on a disconnected graph is a forest.** Compare weights only on connected inputs, as the template does.
- **Tie-breaking.** Several minimum spanning trees can have equal weight: compare weights, not edge sets.
- **Large recursion.** DFS on a path graph of 10^5 nodes overflows a recursive implementation: write the iterative form for production sizes.

## Properties worth testing

1. Kruskal weight equals Prim weight on every connected random graph.
2. Adding an edge never increases the minimum spanning tree weight.
3. Contracting each strongly connected component yields an acyclic graph (check with the topological sort).
4. Reversing all edges leaves the strongly connected components unchanged.

## Not verified

Kahn's and Kosaraju's bounds, and the bipartiteness method, are textbook material not fetched in this run.
