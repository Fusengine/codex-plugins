---
name: power-sample-size
description: General sample-size and power computation for comparing means, verified by simulation; points to marketing-measurement for ad tests
when-to-use: Planning a study or an experiment outside advertising, deciding how many observations are needed, checking that a test has enough power
---

# Power and Sample Size (general)

Verified: 2026-12-17 | Sources: formula for a two-sided z-test of two means (standard result), confirmed by the simulation below executed on python3 3.9.6 on 2026-12-17. **Ad tests** (conversion rates, equal budgets, comparing two periods) are covered by `plugins/marketing-expert/skills/marketing-measurement/references/test-statistics.md`; use that file, do not recompute them here.

## The two numbers that fix everything

Choose the false-positive rate alpha (0.05 by default) and the power (0.80 by default), then the smallest effect worth detecting, `delta`, relative to the standard deviation `sd`. Sample size per group for a two-sided comparison of two means:

`n = 2 * ((z(1 - alpha/2) + z(power)) * sd / delta)^2`, rounded up.

It is an approximation (known `sd`, normal data); with an estimated `sd` and small n the true requirement is a little higher. The formula alone is a claim; the simulation turns it into a result.

## Prove it by simulation

```python
"""power_size.py - run: python3 -I power_size.py

Standard library only (Python 3.9+): sample size for a two-sided z-test of two means, checked by simulation.
"""
import math
import random
from statistics import NormalDist

alpha, power, sd, delta = 0.05, 0.80, 1.0, 0.5
z = NormalDist().inv_cdf

# Sample size per group: n = 2 ((z_{1-alpha/2} + z_{power}) * sd / delta)^2, rounded up.
n = math.ceil(2 * ((z(1 - alpha / 2) + z(power)) * sd / delta) ** 2)
print(f"n per group for delta/sd = {delta / sd}: {n}")

# Simulation: with n per group, how often does the test reject when the true difference is delta?
rng = random.Random(11)
trials, rejected = 4000, 0
crit = z(1 - alpha / 2)
for _ in range(trials):
    m1 = sum(rng.gauss(delta, sd) for _ in range(n)) / n
    m2 = sum(rng.gauss(0, sd) for _ in range(n)) / n
    rejected += abs(m1 - m2) / (sd * math.sqrt(2 / n)) > crit
print(f"simulated power at n={n}: {rejected / trials:.3f} over {trials} trials")
assert abs(rejected / trials - power) < 0.03, "simulated power far from the target"

# The same simulation when there is no difference: the false-positive rate must be near alpha.
rng = random.Random(12)
false_pos = 0
for _ in range(trials):
    m1 = sum(rng.gauss(0, sd) for _ in range(n)) / n
    m2 = sum(rng.gauss(0, sd) for _ in range(n)) / n
    false_pos += abs(m1 - m2) / (sd * math.sqrt(2 / n)) > crit
print(f"simulated false-positive rate: {false_pos / trials:.3f} (target {alpha})")
assert abs(false_pos / trials - alpha) < 0.015
print("power_size: OK")
```

```text
n per group for delta/sd = 0.5: 63
simulated power at n=63: 0.798 over 4000 trials
simulated false-positive rate: 0.054 (target 0.05)
power_size: OK
```

The formula gives 63 per group for an effect of half a standard deviation; simulation at n = 63 rejects 79.8% of the time when the effect is real (target 80%) and 5.4% when there is none (target 5%, within the 4000-trial noise).

## Rules

1. **Fix delta before collecting data**, from the decision it supports, not from the data.
2. **Halving the detectable effect quadruples n.** Say so when a stakeholder asks for a smaller effect.
3. **Account for attrition and clustering.** Inflate n for expected dropouts; correlated observations (repeated measures, groups) need a design-effect factor, not the plain formula.
4. **Underpowered studies mislead twice**: they miss real effects, and the significant ones they do find overstate the effect.
5. **Power for other designs** (proportions, paired data, regression coefficients, survival) follows the same pattern: write the simulation of the real analysis first, then search n. For rates in advertising go to the marketing reference above.

## Routes

Bun: port the 20 lines to TypeScript with a seeded generator (the `mulberry32` of [resample-inference.md](templates/resample-inference.md)) and the normal quantile from a constant (z for 0.975 is 1.959963984540054, checked by `NormalDist().inv_cdf` in python3). python3: the script above. Optional tier: library power calculators ([uv-tier.md](uv-tier.md)), validated against this simulation.
