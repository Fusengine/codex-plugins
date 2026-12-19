# Unit libraries and conversions

Verified: 2026-12-17 | Sources: https://registry.npmjs.org/js-quantities (1.9.0, 2026-12-03), https://github.com/gentooboontoo/js-quantities, https://pint.readthedocs.io/en/stable/ (optional tier)

## Why this matters

A unit error is silent: the program runs and returns a plausible wrong number. The defence is to keep the unit attached to the value until the last moment and to make an impossible conversion throw. A library does both; a remembered conversion factor does neither.

## Which route

| Situation | Use | Proof |
|-----------|-----|-------|
| Bun available (always in this plugin family) | `js-quantities` 1.9.0 | [templates/units-check.md](templates/units-check.md), executed |
| Only `python3` | explicit exact factors written as `fractions.Fraction`, one constant per unit with its definition in a comment | compare against the definition, e.g. 1 in = 0.0254 m |
| uv installed | Pint 0.26.2, needs Python >=3.12 | [uv-tier.md](uv-tier.md), not executed here |

## Rules

- **Exact definitions first.** Inch (0.0254 m), mile (1609.344 m) and knot (1852 m per hour) are exact by definition; a test against them catches a wrong table entry. Do not write a factor from memory: derive it from the definition or the library, then test it.
- **Offsets are not factors.** Celsius and Fahrenheit have an origin, so `x * k` is wrong. In js-quantities use the temperature units (`tempC`, `tempF`, `tempK`) for a point on the scale and the degree units (`degC`) for a difference.
- **Strip once.** `.scalar` returns the number in the quantity's own unit: call it at the output boundary only.
- **Refusal is a feature.** `Qty("5 km").to("s")` throws; keep a test that asserts the throw, so a library upgrade that silently converts is detected.
- **Counts and ratios.** Dimensionless results (radians, ratios, percent) still need a stated convention: write it in the variable name (`angleRad`, `ratio`).
- **Money is not a unit here.** Currency and rounding belong to `science-accounting`.

## Pitfalls

- Mass versus force (kg, N) and the pound-force versus pound-mass confusion: state which one the source means.
- A US versus an imperial gallon, a short versus a long ton: pick the unit by its full name and test one value.
- A parsed free-text quantity (`"5 oz"`) is ambiguous between mass and fluid volume in some tables: construct quantities from a number and an explicit unit token, and assert the dimension afterwards.

## Not verified

The behaviour of js-quantities for units not in the templates (compound units, rounding in `.toPrec`) was not exercised: read its README and run a test before relying on it.
