---
name: tolerances
description: Choosing absolute and relative tolerances from the specification, comparing floats, and writing tolerance assertions that mean something
when-to-use: Writing an assertion on a float result, configuring a solver or integrator, deciding whether two results agree
---

# Tolerances

Verified: 2026-12-17 | Sources: Python `math.isclose` exists in 3.9 (checked by running `hasattr(math, "isclose")` on python3 3.9.6); `Number.EPSILON` is 2^-52 (checked in Bun 1.4.5); solver defaults from the scipy docs (quad: epsabs = epsrel = 1.49e-08).

## The comparison

`|got - want| <= atol + rtol * |want|`

- `rtol` handles scale: 1e-9 means nine correct significant digits.
- `atol` handles values near zero, where a relative test would demand impossible accuracy. Set it from the physical scale of the quantity (a position in metres: 1e-9 m is a nanometre; is that meaningful?), never from habit.
- Pure relative tests fail at zero, pure absolute tests ignore magnitude. Always carry both.

Python: `math.isclose(a, b, rel_tol=..., abs_tol=...)`; `abs_tol` defaults to 0, so a comparison with zero never passes without it. TypeScript: write the one-line helper once and reuse it.

## Choosing the numbers

1. **From the specification.** Money: exact, no tolerance (use decimals, see science-accounting). A measurement with 3 significant digits needs `rtol` far tighter than 1e-3 only if later steps amplify it.
2. **From the algorithm's limit.** The best a float64 result can do is `cond * 2.2e-16` ([conditioning-stability.md](conditioning-stability.md)). A tolerance below that fails for the wrong reason; above it by a factor 10-1000 is a normal choice.
3. **From the method's order.** A method of order p with step h has error about `C h^p`; the tolerance is a statement about h, verified by the order test ([ode-integration.md](ode-integration.md)).
4. **Tighter than the tool, looser than the claim.** Compare two implementations at 1e-12 when both are meant to be accurate to rounding; compare an approximation (series, table) at the accuracy it promises.

## Tolerances for different checks

| Check | Typical choice |
|-------|----------------|
| Exact algorithm vs reference, same precision | a few ulps, `rtol` 1e-14 to 1e-12 |
| Iterative solver stop | relative residual 1e-8 to 1e-12 |
| Adaptive integrator | `rtol` 1e-6 to 1e-9, `atol` from the scale of the state |
| Statistical estimate vs truth | by simulation, not by a float tolerance ([../../science-statistics-forecasting](../../science-statistics-forecasting/SKILL.md)) |

## Assertion hygiene

- Print the actual error next to the tolerance when it passes; a test that passes with error 1e-3 against a 1e-2 tolerance is a warning, not a pass.
- Never loosen a tolerance to make a test pass: find which of conditioning, algorithm or bug explains the gap.
- Every comparison with NaN is false. Write the failure test as `if (!(error <= tol)) throw`, which rejects NaN; `if (error > tol) throw` silently passes it.
