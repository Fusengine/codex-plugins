# Template: HiGHS (scipy) and CP-SAT with a proof of optimality (uv tier)

Verified: 2026-12-17 | Sources: https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.milp.html (`milp(c, *, integrality, bounds, constraints, options)`, minimizes, wrapper of HiGHS, `status` 0 optimal / 1 limit / 2 infeasible / 3 unbounded / 4 other, `mip_gap`, `time_limit`), https://developers.google.com/optimization/cp/cp_solver (CP-SAT: `cp_model.CpModel`, `new_int_var`, `add`, `cp_model.CpSolver`, `solver.solve`, `solver.value`, `cp_model.OPTIMAL`, `cp_model.FEASIBLE`, `solver.status_name`), https://pypi.org/pypi/scipy/json (1.18.1, 2026-08-21, Python >=3.12), https://pypi.org/pypi/ortools/json (9.15.6755, 2026-01-14, Python >=3.9), https://docs.astral.sh/uv/guides/scripts/

**Not executed: requires uv.** uv is not installed on the reference machine and this plugin never installs it. Syntax was checked with `python3 -m py_compile` only. Run it where `command -v uv` succeeds: `uv run solvers_uv.py`. Expected outcome on the same data as [milp-with-check.md](milp-with-check.md): optimum 307 with x = (2, 1, 5, 0).

What it would prove: HiGHS solves the integer model with status 0; the point is re-checked from the raw data; CP-SAT then shows that "profit >= optimum + 1" is infeasible, which is an independent proof of optimality, not a second opinion from the same algorithm.

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy==1.18.1", "ortools==9.15.6755"]
#
# [tool.uv]
# exclude-newer = "2026-12-17T00:00:00Z"
# ///
"""HiGHS result re-checked from raw data, then optimality proven by CP-SAT infeasibility."""
import numpy as np
from ortools.sat.python import cp_model
from scipy.optimize import Bounds, LinearConstraint, milp

profit = np.array([30, 22, 45, 12])
A = np.array([[4, 3, 6, 2], [3, 2, 4, 1], [1, 1, 2, 1]])
b = np.array([41, 31, 15])

res = milp(
    c=-profit,  # milp minimizes
    constraints=LinearConstraint(A, -np.inf, b),
    integrality=np.ones(4),
    bounds=Bounds(0, np.inf),
)
assert res.status == 0, f"not optimal: status {res.status} ({res.message})"
x = np.rint(res.x).astype(int)
assert (A @ x <= b).all() and (x >= 0).all(), "returned point violates the raw constraints"
best = int(profit @ x)
print(f"HiGHS: status {res.status}, objective {best}, x {x.tolist()}, mip_gap {res.mip_gap}")

# Independent proof: no feasible point reaches best + 1
model = cp_model.CpModel()
v = [model.new_int_var(0, 20, f"x{j}") for j in range(4)]
for i in range(3):
    model.add(sum(int(A[i][j]) * v[j] for j in range(4)) <= int(b[i]))
model.add(sum(int(profit[j]) * v[j] for j in range(4)) >= best + 1)
solver = cp_model.CpSolver()
status = solver.solve(model)
print(f"CP-SAT: best + 1 is {solver.status_name(status)}")
ok = status == cp_model.INFEASIBLE
print("PASS" if ok else "FAIL")
raise SystemExit(0 if ok else 1)
```

## Notes

- The variable upper bound 20 in the CP-SAT part must come from the constraints (here finishing allows at most 15 units): derive and state it, otherwise "infeasible" only covers the box.
- A time-limited run (`options={"time_limit": ...}`) returns status 1: report it as not proven optimal.
- Z3 (z3-solver 5.5.0.0) and CVXPY (1.9.4) are listed in [../uv-tier.md](../uv-tier.md) with their status; no template is given because their API was not verified in this run.
