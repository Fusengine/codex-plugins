# Optional tier: uv + PROJ/pyproj and Pint

Verified: 2026-12-17 | Sources: https://docs.astral.sh/uv/guides/scripts/ (inline metadata, `uv run`, `exclude-newer`), https://peps.python.org/pep-0723/ (PEP 723, status Final), https://pypi.org/pypi/pyproj/json (3.8.0, 2026-09-05, Python >=3.12), https://pypi.org/pypi/pint/json (0.26.2, 2026-10-19, Python >=3.12), https://pyproj4.github.io/pyproj/stable/api/geod.html (`Geod` forward and inverse computations), https://pint.readthedocs.io/en/stable/

## Why this tier exists

PROJ holds the authoritative datum-transformation database (grids, time-dependent transformations) that no Bun or stdlib route reproduces. When a task needs a transformation between two named datums, or an oracle to cross-check proj4, this is the only route. Everything else in this skill runs without it.

## When it applies

| Need | Without uv | With uv |
|------|-----------|---------|
| Geodesic distance | geographiclib-geodesic (Bun) or own Vincenty (python3) | same, pyproj `Geod` as extra oracle |
| Datum transformation between named realizations | not verified: report it | pyproj `Transformer` with the PROJ database |
| Unit registry with uncertainty and arrays | js-quantities | Pint |

## Rules

Generic uv rules (inline metadata, exact pins, `exclude-newer`, lock file, commands) are owned by [uv-pep723.md](../../science-compute-verify/references/uv-pep723.md); this page adds only the geodesy rules.

- **Detect, never install.** `command -v uv`; if absent, report "not verified: needs uv for pyproj" and stop that part of the task.
- **Python version.** pyproj 3.8.0 and Pint 0.26.2 require Python >=3.12, newer than the system Python 3.9 on the reference machine: the script header must say `requires-python = ">=3.12"` and uv must be able to fetch an interpreter. How `uv run` selects or downloads a Python was not verified in this skill.
- **Same proof as the other routes.** The pyproj result must reproduce the published value 54 972.271 m within 1 mm; a tier that does not is not an oracle.
- **Mark the output.** Every figure from this tier carries "uv run, pyproj 3.8.0" in its provenance line; the template in this skill is "not executed here".

## Template

[templates/geodesy-pyproj-uv.md](templates/geodesy-pyproj-uv.md): pyproj `Geod` inverse on the published case, a `Transformer` round trip, and a Pint conversion. Syntax checked with `python3 -m py_compile`; not executed: requires uv.

## Not verified

`uv run --python` behaviour; pyproj `Transformer` behaviour with grids; Pint features beyond the conversion in the template.
