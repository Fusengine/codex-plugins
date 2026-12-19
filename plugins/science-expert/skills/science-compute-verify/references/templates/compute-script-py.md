---
name: compute-script-py
description: Complete Python standard-library script (3.9-safe) that computes the same figures as the Bun template, cross-checks each by a second route, plus a marked optional uv variant
keywords: python3, decimal, fractions, standard library, provenance, PEP 723, uv, mpmath, sympy
---

# Template: compute script on the Python standard library

## Usage

Tier 2 of the runtime order (`runtime-detection.md`): no package to install, runs on the macOS system `python3` (3.9). It reproduces the three figures of `compute-script-ts.md` with `decimal` and `fractions`, so the two runtimes can be compared line by line. The data are invented.

```bash
python3 -I compute.py
```

`-I` is isolated mode: no user site-packages, no `PYTHONPATH`, no script-directory imports, so the result does not depend on the machine's environment.

Verified: 2026-12-17 | Sources: https://docs.python.org/3.9/library/decimal.html, https://docs.python.org/3.9/library/fractions.html, https://physics.nist.gov/cuu/Constants/Table/allascii.txt (CODATA 2022).

---

## `compute.py`

```python
# compute.py
"""Exact figures on the standard library only (3.9-safe). Run: python3 -I compute.py"""
import sys
from dataclasses import dataclass
from datetime import date
from decimal import ROUND_HALF_EVEN, Decimal, getcontext
from fractions import Fraction
from typing import List

COMMAND = "python3 -I compute.py"
RUNTIME = "python@" + sys.version.split()[0]
TODAY = date.today().isoformat()
getcontext().prec = 50


@dataclass(frozen=True)
class Figure:
    """One traced figure: value and origin (an official URL, or "spec")."""

    label: str
    value: str
    source: str

    def provenance(self) -> str:
        """One line: figure, runtime, command, source, date."""
        head = "%s = %s" % (self.label, self.value)
        return " — ".join([head, RUNTIME, COMMAND, self.source, TODAY])


figures: List[Figure] = []

# Figure 1: binary floating point versus exact decimal.
float_sum = 0.1 + 0.2
exact_sum = Decimal("0.1") + Decimal("0.2")
assert float_sum != 0.3
assert exact_sum == Decimal("0.3")
assert Fraction("0.1") + Fraction("0.2") == Fraction(3, 10)
figures.append(Figure("0.1 + 0.2 (binary64)", repr(float_sum), "spec"))
figures.append(Figure("0.1 + 0.2 (decimal)", str(exact_sum), "spec"))

# Figure 2: 12500.00 at 3.75 % for 10 years, cents half-even.
# Route A: Decimal. Route B: exact Fraction.
growth_a = Decimal("12500") * Decimal("1.0375") ** 10
growth_b = Fraction(12500) * Fraction(10375, 10000) ** 10
assert Fraction(growth_a) == growth_b, "routes A and B disagree"
cents = growth_a.quantize(Decimal("0.01"), rounding=ROUND_HALF_EVEN)
figures.append(Figure("12500.00 at 3.75 % over 10 years", str(cents), "spec"))

# Figure 3: Faraday constant = N_A x e (both exact in the 2019 SI).
faraday = Decimal("6.02214076e23") * Decimal("1.602176634e-19")
assert faraday.quantize(Decimal("0.00001")) == Decimal("96485.33212")
source = "https://physics.nist.gov/cuu/Constants/Table/allascii.txt (CODATA 2022)"
figures.append(Figure("Faraday constant (C/mol)", format(faraday, "f"), source))

for figure in figures:
    print(figure.provenance())
```

---

## Optional variant: uv + PEP 723 (requires uv)

Use only when `command -v uv` succeeds and the figure needs a library the standard library lacks: here `mpmath` (arbitrary-precision reference) and `sympy` (symbolic check). Without uv, report "not verified - needs uv for mpmath/sympy". Do not install uv from the agent. The block follows PEP 723 and the uv scripts guide; the dependencies are pinned and `exclude-newer` freezes the resolution date.

```python uv-only
# compute_uv.py
# /// script
# requires-python = ">=3.9"
# dependencies = ["mpmath==1.3.0", "sympy==1.14.0"]
# [tool.uv]
# exclude-newer = "2026-12-17T00:00:00Z"
# ///
import mpmath
import sympy

mpmath.mp.dps = 60
root2 = mpmath.sqrt(2)
assert abs(root2 * root2 - 2) < mpmath.mpf(10) ** -58
x = sympy.symbols("x")
assert sympy.simplify(sympy.diff(x**3, x) - 3 * x**2) == 0
print("sqrt(2) =", mpmath.nstr(root2, 50), "- mpmath@" + mpmath.__version__)
print("d/dx x^3 =", sympy.diff(x**3, x), "- sympy@" + sympy.__version__)
```

```bash
uv run compute_uv.py     # inline metadata present: project dependencies are ignored
```

Pin note: `sympy==1.14.0` declares `mpmath<1.4,>=1.1.0` (PyPI metadata, https://pypi.org/pypi/sympy/1.14.0/json), so `mpmath` is pinned to 1.3.0 even though 1.4.1 exists; pinning both to their latest makes the resolution fail. Read the pair's constraints before pinning.

Authoring note: `uv` was not installed on the authoring machine, so `uv run` itself was not run. The metadata block was matched with the PEP 723 regular expression and read as TOML, and the script body was run on Python 3.9.6 in a throwaway virtual environment holding exactly `mpmath==1.3.0` and `sympy==1.14.0`.

Sources: https://peps.python.org/pep-0723/, https://docs.astral.sh/uv/guides/scripts/ (Verified: 2026-12-17).
