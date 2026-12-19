# Template: graph algorithms with the Python standard library

Verified: 2026-12-17 | Sources: https://docs.python.org/3.9/library/heapq.html (heap queue, min-heap), https://docs.python.org/3.9/library/graphlib.html (`TopologicalSorter`, raises on cycles), https://docs.python.org/3.9/library/random.html

Runtime: `python3 -I graph_oracle.py`, standard library only, valid on Python 3.9. Executed 2026-12-17 on Python 3.9.6 (output below). Use when Bun is absent or the reference must be Python; the Bun template is the first choice.

What it proves: Dijkstra with `heapq` equals Bellman-Ford on 3000 seeded graphs; a topological order from `graphlib` respects every edge; a cycle is reported, not ignored; the minimum spanning tree weight from Kruskal equals a brute-force minimum over all spanning subsets on small graphs.

```python
"""Graph algorithms proven against independent oracles. Standard library only."""
import heapq
import itertools
import random
from graphlib import CycleError, TopologicalSorter

SEED = 20261217
INF = float("inf")


def dijkstra(n, adj, src):
    """Shortest distances from src for non-negative weights, O((V + E) log V)."""
    dist = [INF] * n
    dist[src] = 0
    done = [False] * n
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if done[u]:
            continue
        done[u] = True
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(heap, (dist[v], v))
    return dist


def bellman_ford(n, adj, src):
    """Independent oracle, O(V E)."""
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u in range(n):
            if dist[u] == INF:
                continue
            for v, w in adj[u]:
                if dist[u] + w < dist[v]:
                    dist[v] = dist[u] + w
    return dist


def kruskal(n, edges):
    """Minimum spanning forest weight with union-find."""
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    for w, a, b in sorted(edges):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            total += w
    return total


def brute_mst(n, edges):
    """Minimum weight over every edge subset that connects all vertices (n small)."""
    best = INF
    for k in range(n - 1, len(edges) + 1):
        for subset in itertools.combinations(edges, k):
            parent = list(range(n))

            def find(x):
                while parent[x] != x:
                    x = parent[x]
                return x

            comps = n
            for _, a, b in subset:
                ra, rb = find(a), find(b)
                if ra != rb:
                    parent[ra] = rb
                    comps -= 1
            if comps == 1:
                best = min(best, sum(e[0] for e in subset))
    return best


rnd = random.Random(SEED)
bad = 0
for _ in range(3000):
    n = rnd.randint(1, 12)
    adj = [[] for _ in range(n)]
    for _ in range(rnd.randint(0, 3 * n)):
        adj[rnd.randrange(n)].append((rnd.randrange(n), rnd.randint(0, 20)))
    bad += dijkstra(n, adj, 0) != bellman_ford(n, adj, 0)
print(f"dijkstra vs bellman-ford: 3000 graphs, seed {SEED}, mismatches {bad}")

mst_bad = 0
for _ in range(200):
    n = rnd.randint(2, 6)
    edges = [(rnd.randint(1, 9), a, b) for a in range(n) for b in range(a + 1, n) if rnd.random() < 0.7]
    brute = brute_mst(n, edges)
    if brute != INF:  # connected graph: forest weight is the spanning-tree weight
        mst_bad += kruskal(n, edges) != brute
print(f"kruskal vs brute force: 200 graphs, mismatches {mst_bad}")

deps = {"build": {"compile", "assets"}, "compile": {"parse"}, "assets": set(), "parse": set()}
order = list(TopologicalSorter(deps).static_order())
topo_ok = all(order.index(p) < order.index(t) for t, ps in deps.items() for p in ps)
try:
    TopologicalSorter({"a": {"b"}, "b": {"a"}}).prepare()
    cycle_ok = False
except CycleError:
    cycle_ok = True
print(f"topological order {order}, respects edges: {topo_ok}; cycle detected: {cycle_ok}")

ok = bad == 0 and mst_bad == 0 and topo_ok and cycle_ok
print("PASS" if ok else "FAIL")
raise SystemExit(0 if ok else 1)
```

## Executed output (Python 3.9.6, 2026-12-17)

```text
dijkstra vs bellman-ford: 3000 graphs, seed 20261217, mismatches 0
kruskal vs brute force: 200 graphs, mismatches 0
topological order ['assets', 'parse', 'compile', 'build'], respects edges: True; cycle detected: True
PASS
```

## Notes

- The `kruskal` weight is compared only when the random graph is connected; a disconnected case would compare a forest with no spanning tree.
- Python tuples compare element by element, so equal-weight edges are ordered by endpoints: results are deterministic.
