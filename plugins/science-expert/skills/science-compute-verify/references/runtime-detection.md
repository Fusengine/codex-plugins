---
name: runtime-detection
description: The three runtime tiers (Bun + TypeScript, Python standard library, uv) for producing a figure, how to detect them, and what to report when a tier is missing
when-to-use: Before the first computation of a task, and whenever a figure needs a library that may not be installed
keywords: bun, python3, uv, runtime detection, command -v, tiers, not verified, requires-python
priority: critical
related: bun-typescript.md, python-stdlib.md, uv-pep723.md, provenance-format.md
---

# Runtime detection

**Load when:** starting any computation, or when a figure seems to need a library.

Verified: 2026-12-17 | Sources: https://docs.astral.sh/uv/guides/scripts/ (uv scripts, `requires-python`), https://pypi.org/pypi/numpy/json and https://pypi.org/pypi/scipy/json (`requires_python`), https://docs.python.org/3.9/library/decimal.html.

---

## Why three tiers

A figure is only as good as the code that produced it, and that code has to run on the machine at hand. Bun is a prerequisite of every fusengine plugin, so tier 1 is always present. The Python standard library covers exact arithmetic, statistics basics and hashing on any host with `python3`. uv is a convenience for heavy Python libraries; the owner decided it must never be a prerequisite, so a missing uv is an answer to report, never an obstacle to remove by installing it.

| Tier | Runtime | Covers | Does not cover |
|------|---------|--------|----------------|
| 1 | Bun + TypeScript, npm libraries with exact versions | exact and arbitrary-precision arithmetic (`bigint`, decimal.js, mathjs), property tests (fast-check), hashes and curves (noble), most of statistics, own algorithms with proofs | symbolic algebra, industrial solvers, a PROJ oracle, scipy-class numerics |
| 2 | `python3` standard library, 3.9 floor | `decimal`, `fractions`, `math`, `statistics` (3.9 subset), `random`, `hashlib`, `hmac`, `secrets`, `graphlib` | anything third-party |
| 3 | uv + PEP 723 script, only if installed | scipy, numpy, sympy, mpmath, OR-Tools, statsmodels, pyproj | nothing, but it needs uv and network access |

First available tier that covers the task wins. Prefer tier 1 for TypeScript-shaped work and tier 2 when the reference must be independent of the JavaScript stack (a second language is a free cross-check).

## Detect, never assume

```bash
for tool in bun python3 uv; do
  if command -v "$tool" >/dev/null 2>&1; then echo "$tool: yes"; else echo "$tool: no"; fi
done
bun --version
python3 -I --version
command -v uv >/dev/null 2>&1 && uv --version
```

Record the three answers and the versions in the proof. A host with an old `python3` is the norm: the macOS system interpreter is 3.9.x, and the current numpy 2.5.5 and scipy 1.18.1 declare `requires_python >=3.12` (PyPI JSON, 2026-12-17), so those packages cannot run on it. Whether uv can fetch a newer interpreter by itself was not verified; do not rely on it.

## When the needed tier is missing

| Need | Tier absent | Do |
|------|-------------|----|
| A library only on tier 3 | uv | Compute what tiers 1-2 can prove (own reference, property tests) and report the rest as `not verified - needs uv for <library>` |
| An npm library | network blocked | Use `bigint` or the Python standard library; report the substitution |
| A figure with no executable route at all | any | Report `not verified`, never a figure from memory |

The agent never installs uv, Bun or Python, and never runs `pip install` on the system interpreter. Telling the owner where the official installer is (https://docs.astral.sh/uv/getting-started/installation/) is allowed; running it is not.

## Dependencies stay out of the repository

Create a scratch folder (`scratch/compute/` inside the task's own directory or the session scratchpad), install npm packages there with exact versions, and keep `bun.lock` with the script so the run is reproducible. A throwaway Python virtual environment (`python3 -m venv`) is acceptable in the scratch folder for checking a tier-3 script body, but it does not replace the `uv run` proof and must be reported as such.
