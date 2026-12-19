---
name: uv-tier
description: Optional uv tier for numerics - numpy, scipy and mpmath snippets for references that need heavy libraries; never executed here, never a prerequisite
when-to-use: uv is already installed and a result needs LAPACK-grade routines, scipy ODE or sparse solvers, or an arbitrary-precision transcendental reference
---

# Optional uv Tier (numerics)

Verified: 2026-12-17 | Sources: PyPI JSON (numpy 2.5.5 requires Python >=3.12, scipy 1.18.1 requires >=3.12, mpmath 1.4.1 requires >=3.9); https://docs.astral.sh/uv/guides/scripts/ (PEP 723 inline metadata); numpy and scipy doc pages cited in each file of this skill.

## Rules

Generic uv rules (inline metadata, exact pins, `exclude-newer`, lock file, commands) are owned by [uv-pep723.md](../../science-compute-verify/references/uv-pep723.md); this page adds only the numerics libraries.

1. Detect first: `command -v uv`. If absent, do not install it; use the Bun or `python3` route, or report `not verified - needs uv for <library>`.
2. The system `python3` here is 3.9: numpy and scipy need Python >=3.12, so these scripts must declare `requires-python = ">=3.12"` and let uv provide the interpreter. Not verified in this repository: the exact `uv run --python` behaviour.
3. Every block below is marked **not executed: requires uv** in this repository. Run it before quoting any number from it, and add the proof line with its output.

## Dense solve with conditioning (numpy, scipy)

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy"]
# ///
# not executed: requires uv
import numpy as np
from scipy.linalg import lu_factor, lu_solve

n = 8
a = 1.0 / (np.arange(n)[:, None] + np.arange(n)[None, :] + 1)  # Hilbert matrix
b = a @ np.ones(n)
lu, piv = lu_factor(a)
x = lu_solve((lu, piv), b)
print("cond2", np.linalg.cond(a), "error", np.max(np.abs(x - 1)))
```

`lu_factor` / `lu_solve` are the LAPACK getrf/getrs wrappers; `numpy.linalg.cond(a)` with `p=None` is the 2-norm via the SVD.

## ODE with a stiff method (scipy)

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["scipy"]
# ///
# not executed: requires uv
from scipy.integrate import solve_ivp

sol = solve_ivp(lambda t, y: -50 * y, (0.0, 1.0), [1.0], method="Radau", rtol=1e-8, atol=1e-12)
print(sol.y[0, -1])  # compare with exp(-50) = 1.93e-22
```

`solve_ivp` defaults to `RK45`; `Radau`, `BDF` and `LSODA` are the stiff-capable choices.

## Sparse solves (scipy)

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["scipy"]
# ///
# not executed: requires uv
import numpy as np
from scipy.sparse import diags
from scipy.sparse.linalg import spsolve

n = 200
h = 1 / (n + 1)
a = diags([-1, 2, -1], [-1, 0, 1], shape=(n, n), format="csr") / h**2
x = spsolve(a, np.ones(n))
grid = np.arange(1, n + 1) * h
print(np.max(np.abs(x - grid * (1 - grid) / 2)))  # analytic solution of -u'' = 1
```

## Arbitrary-precision reference (mpmath)

```python uv-only
# /// script
# requires-python = ">=3.9"
# dependencies = ["mpmath"]
# ///
# not executed: requires uv
from mpmath import mp, mpf, cos

mp.dps = 50  # decimal digits of working precision
x = mpf("1e-8")
print((1 - cos(x)) / x**2)  # 0.5 to about 34 digits (the cancellation costs 16 of the 50)
```

mpmath can run without uv when it is already installed for `python3`; check with `python3 -c "import mpmath"`.
