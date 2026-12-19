# Dimensional analysis

Verified: 2026-12-17 | Sources: executed in [templates/units-check.md](templates/units-check.md); Buckingham pi theorem as in any mechanics text (statement only, no figure taken from it)

## Why this matters

A formula whose two sides have different dimensions is wrong before any number is plugged in. Checking dimensions costs a few lines and catches missing factors, swapped variables and wrong exponents without a reference value.

## Method

1. Choose base dimensions: mass M, length L, time T (add temperature, current, amount, luminous intensity only when needed).
2. Write every quantity as an exponent vector, e.g. acceleration = (0, 1, -2).
3. Multiplication adds vectors, division subtracts, a power multiplies, a square root halves. Addition and comparison require equal vectors.
4. Assert the result vector equals the expected one, and assert that a deliberately wrong variant is rejected (negative control).

The template computes: pendulum period `sqrt(L/g)` has dimension T; kinetic energy `m v^2` equals work `F d`; `sqrt(L*g)` is rejected as a time.

## Buckingham pi

A physical relation among n quantities with k independent base dimensions can be written with n - k dimensionless groups. Use it to reduce a simulation sweep (fewer parameters to scan) and to choose similarity tests: two setups with equal groups behave alike. To find the groups, build the n x k exponent matrix and compute its null space; do the null space exactly with `fractions.Fraction` (Python) or a rational type, not with floats, so exponents come out as clean ratios.

## Checks that pay

- **Constants carry dimensions.** A constant with a hidden unit (a fudge factor of 0.5 "per second") is the usual place a formula breaks; give it a name and a unit.
- **Logarithms and exponentials need dimensionless arguments.** `log(x)` with x in metres is wrong; write `log(x / x0)`.
- **Angles are dimensionless but conventional.** State radians or degrees; trigonometric library functions take radians.
- **Scaling test.** Multiply every length by 10 and every time by 10 in the inputs: a correct formula returns the output scaled by the exponent vector. This detects a wrong exponent without a library.

## Not covered

Uncertainty propagation (intervals, `uncertainties`-style) is in `science-compute-verify`; unit-aware ODE state vectors are in `science-physics-simulation`.
