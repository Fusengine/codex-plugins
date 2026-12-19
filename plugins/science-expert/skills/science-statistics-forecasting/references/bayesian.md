---
name: bayesian
description: Bayesian estimation - conjugate updates, grid posteriors, credible intervals, stating priors, checking by independent computation
when-to-use: A small sample needs an honest interval, prior knowledge must be combined with data, a proportion or rate is estimated, a posterior must be computed without a probabilistic-programming library
---

# Bayesian Estimation

Verified: 2026-12-17 | Sources: both blocks below executed 2026-12-17 (Bun 1.4.5, python3 3.9.6); Beta-Binomial conjugacy is a closed-form result, confirmed here by two independent computations.

## When it earns its place

Small samples, a real prior (a previous study, a physical bound), or a question phrased as "how probable is it that the rate exceeds x". With a flat prior and plenty of data the answer matches the frequentist one; with little data the prior matters and must be stated.

## Rules

1. **State the prior and why.** Beta(1, 1) is flat, not "no assumption". Show the result under a second reasonable prior; if the conclusion flips, the data do not settle it.
2. **Check by a second method.** Closed form against Monte Carlo, or grid against closed form, as below.
3. **Report a credible interval and the posterior mean**, with the data (successes, trials).
4. **Do not call it a confidence interval.** A 95% credible interval says the parameter lies in it with 95% posterior probability, given model and prior.

## Conjugate case, python3 stdlib

Beta prior plus binomial data gives a Beta posterior: Beta(a + k, b + n - k).

```python
"""bayes_beta.py - run: python3 -I bayes_beta.py

Standard library only (Python 3.9+): conjugate Beta-Binomial update, checked against seeded Monte Carlo draws.
"""
import math
import random

# Beta(1, 1) prior, 7 successes in 20 trials -> Beta(8, 14) posterior (conjugate update).
a, b = 1 + 7, 1 + 13
mean_exact = a / (a + b)
var_exact = a * b / ((a + b) ** 2 * (a + b + 1))

rng = random.Random(7)
draws = sorted(rng.betavariate(a, b) for _ in range(200_000))
mc_mean = sum(draws) / len(draws)
lo, hi = draws[int(0.025 * len(draws))], draws[int(0.975 * len(draws)) - 1]
print(f"posterior Beta({a}, {b}): mean {mean_exact:.4f} (MC {mc_mean:.4f}), sd {math.sqrt(var_exact):.4f}, 95% credible [{lo:.3f}, {hi:.3f}]")
assert abs(mc_mean - mean_exact) < 0.002
print("bayes_beta: OK")
```

```text
posterior Beta(8, 14): mean 0.3636 (MC 0.3637), sd 0.1003, 95% credible [0.181, 0.570]
bayes_beta: OK
```

## Grid posterior, Bun + TypeScript

Works for any prior shape and needs no special functions: evaluate prior times likelihood on a fine grid, normalise, read moments and quantiles. Cost grows with the number of parameters (a grid over one or two parameters is fine; beyond that use sampling).

```ts
// bayes-grid.ts - run: bun run bayes-grid.ts
// Grid posterior for a proportion: no special functions, any prior shape. Checked against the
// conjugate closed form: Beta(1,1) prior + 7 successes in 20 trials gives Beta(8, 14).
const successes = 7;
const trials = 20;
const points = 20001;
const grid = Array.from({ length: points }, (_, i) => (i + 0.5) / points); // midpoints of (0, 1)
const prior = grid.map(() => 1); // uniform; replace with any non-negative function of p
const unnorm = grid.map((p, i) => prior[i] * p ** successes * (1 - p) ** (trials - successes));
const total = unnorm.reduce((s, v) => s + v, 0);
const post = unnorm.map((v) => v / total);

const mean = post.reduce((s, v, i) => s + v * grid[i], 0);
const variance = post.reduce((s, v, i) => s + v * (grid[i] - mean) ** 2, 0);
const quantile = (q: number): number => {
  let acc = 0;
  for (let i = 0; i < points; i++) {
    acc += post[i];
    if (acc >= q) return grid[i];
  }
  return grid[points - 1];
};
const [lo, hi] = [quantile(0.025), quantile(0.975)];

const a = 1 + successes;
const b = 1 + trials - successes;
const exactMean = a / (a + b);
const exactVar = (a * b) / ((a + b) ** 2 * (a + b + 1));
console.log(`grid: mean ${mean.toFixed(4)} sd ${Math.sqrt(variance).toFixed(4)} 95% credible [${lo.toFixed(3)}, ${hi.toFixed(3)}]`);
console.log(`closed form Beta(${a}, ${b}): mean ${exactMean.toFixed(4)} sd ${Math.sqrt(exactVar).toFixed(4)}`);
if (Math.abs(mean - exactMean) > 1e-6 || Math.abs(variance - exactVar) > 1e-6) throw new Error("grid posterior differs from the conjugate result");
console.log("bayes-grid: OK");
```

```text
grid: mean 0.3636 sd 0.1003 95% credible [0.181, 0.570]
closed form Beta(8, 14): mean 0.3636 sd 0.1003
bayes-grid: OK
```

The grid mean 0.3636 and standard deviation 0.1003 match the closed form to 1e-6, and the 95% credible interval [0.181, 0.570] matches the Monte Carlo draws.

## Limits and escalation

- Multi-parameter models (hierarchical, regression with priors) need MCMC or variational tools: no verified Bun route; optional tier or `not verified` ([uv-tier.md](uv-tier.md)).
- Improper or very wide priors on poorly identified parameters give nonsense that looks precise.
- Posterior probabilities are conditional on the model; check the model against the data (does simulated data from the fit resemble the real data?).
