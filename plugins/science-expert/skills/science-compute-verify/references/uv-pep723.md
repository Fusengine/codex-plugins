---
name: uv-pep723
description: Optional tier 3 - running a Python script with pinned third-party dependencies through uv and PEP 723 inline metadata, only when uv is already installed
when-to-use: A figure needs scipy, numpy, sympy, mpmath, OR-Tools, statsmodels or pyproj and `command -v uv` succeeds
keywords: uv, PEP 723, inline script metadata, exclude-newer, uv lock --script, requires-python, --no-project
priority: medium
related: runtime-detection.md, python-stdlib.md, templates/compute-script-py.md
---

# uv + PEP 723 (optional, requires uv)

**Load when:** `command -v uv` succeeds and tiers 1-2 cannot cover the figure. If uv is absent, do not load this page for action: report `not verified - needs uv for <library>` (see `runtime-detection.md`).

Verified: 2026-12-17 | Sources: https://docs.astral.sh/uv/guides/scripts/ (page dated 2026-12-03), https://peps.python.org/pep-0723/ (status Final; canonical spec at https://packaging.python.org/en/latest/specifications/inline-script-metadata/), https://docs.astral.sh/uv/getting-started/installation/.

---

## Inline metadata

The metadata is a TOML block in comments at the top of the script. Both the opening and closing lines are exact (`# /// script`, `# ///`); every line between starts with `#`.

```python
# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.5.5", "scipy==1.18.1"]
# [tool.uv]
# exclude-newer = "2026-12-17T00:00:00Z"
# ///
```

The versions above are the latest on PyPI on 2026-12-17 (https://pypi.org/pypi/numpy/json, https://pypi.org/pypi/scipy/json); both declare `requires_python >=3.12`, so `requires-python` must say so. A pair of packages can constrain each other (sympy 1.14.0 requires `mpmath<1.4`): resolve the pair before pinning (`templates/compute-script-py.md`, pin note).

## Commands

| Goal | Command |
|------|---------|
| Run a script that has inline metadata | `uv run script.py` (project dependencies are ignored; `--no-project` not needed) |
| Run a dependency-free script inside a project folder | `uv run --no-project script.py` (the flag goes before the script name) |
| Add a dependency to the block | `uv add --script script.py 'pkg==x.y.z'` |
| Lock the script | `uv lock --script script.py` (creates `script.py.lock` beside it) |
| Executable script | first line `#!/usr/bin/env -S uv run --script`, then `chmod +x` |

Reproducibility has two layers: pinned `==` versions, plus either the lock file or `exclude-newer` (an RFC 3339 timestamp: only distributions released before it are considered). Commit the script and its lock file; record `uv --version` in the proof.

## Limits of what is verified here

- uv was not installed on the machine where this skill was written, so `uv run` itself was never executed; the metadata block syntax was matched against the PEP 723 reference regular expression and parsed as TOML, and the dependency pair was checked in a throwaway virtual environment.
- Whether uv downloads a missing Python interpreter on its own was not verified; treat an interpreter that satisfies `requires-python` as a prerequisite until proven.
- The agent never installs uv. The official installer is documented at https://docs.astral.sh/uv/getting-started/installation/ for the owner.
