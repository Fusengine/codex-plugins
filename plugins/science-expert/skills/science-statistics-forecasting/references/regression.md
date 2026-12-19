---
name: regression
description: Ordinary least squares, diagnostics that summary statistics hide (Anscombe), numerical method choice, GLMs and when to leave the Bun and stdlib routes
when-to-use: Fitting a line or a linear model, reading R-squared, checking residuals, deciding whether a fitted relationship is trustworthy
---

# Regression

Verified: 2026-12-17 | Sources: Anscombe's quartet data and published fit (y = 3.00 + 0.500 x, R2 = 0.67) https://en.wikipedia.org/wiki/Anscombe%27s_quartet; numerical choices from the science-numerics references ([linear-algebra.md](../../science-numerics/references/linear-algebra.md)).

## Summary numbers hide the problem

Anscombe's quartet has four datasets with the same fitted line, R2 and correlation. Executed on sets I and II:

```ts
// ols-diagnostics.ts - run: bun run ols-diagnostics.ts
// Simple linear regression in closed form, with the diagnostic that the summary numbers hide.
// Anscombe's quartet, sets I and II: identical fitted line, very different data.
export interface Fit {
  slope: number;
  intercept: number;
  r2: number;
  residuals: number[];
}

/** Ordinary least squares for y = intercept + slope * x (centred form: no normal-equation cancellation). */
export function ols(x: number[], y: number[]): Fit {
  const n = x.length;
  const mx = x.reduce((s, v) => s + v, 0) / n;
  const my = y.reduce((s, v) => s + v, 0) / n;
  const sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0);
  const sxy = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0);
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const residuals = y.map((v, i) => v - (intercept + slope * x[i]));
  const ssRes = residuals.reduce((s, r) => s + r * r, 0);
  const ssTot = y.reduce((s, v) => s + (v - my) ** 2, 0);
  return { slope, intercept, r2: 1 - ssRes / ssTot, residuals };
}

/** Correlation between the residuals and x^2 (centred): a curved pattern in the residuals shows up here. */
export function curvature(x: number[], residuals: number[]): number {
  const mx = x.reduce((s, v) => s + v, 0) / x.length;
  const sq = x.map((v) => (v - mx) ** 2);
  const ms = sq.reduce((s, v) => s + v, 0) / sq.length;
  const num = residuals.reduce((s, r, i) => s + r * (sq[i] - ms), 0);
  const den = Math.sqrt(residuals.reduce((s, r) => s + r * r, 0) * sq.reduce((s, v) => s + (v - ms) ** 2, 0));
  return num / den;
}

const x = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5];
const y1 = [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68];
const y2 = [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74];
const f1 = ols(x, y1);
const f2 = ols(x, y2);
for (const [name, f, y] of [["set I", f1, y1], ["set II", f2, y2]] as const) {
  console.log(`${name}: slope ${f.slope.toFixed(3)} intercept ${f.intercept.toFixed(3)} R2 ${f.r2.toFixed(3)} residual-curvature ${curvature(x, f.residuals).toFixed(2)} (n=${y.length})`);
}
// Published summary of the quartet: slope 0.500, intercept 3.00, R2 0.67 for every set.
for (const f of [f1, f2]) {
  if (Math.abs(f.slope - 0.5) > 0.001 || Math.abs(f.intercept - 3.0) > 0.01 || Math.abs(f.r2 - 0.67) > 0.005) throw new Error("does not match the published fit");
}
if (!(Math.abs(curvature(x, f2.residuals)) > 0.9 && Math.abs(curvature(x, f1.residuals)) < 0.5)) throw new Error("diagnostic did not separate the sets");
console.log("ols-diagnostics: OK");
```

```text
set I: slope 0.500 intercept 3.000 R2 0.667 residual-curvature -0.25 (n=11)
set II: slope 0.500 intercept 3.001 R2 0.666 residual-curvature -1.00 (n=11)
ols-diagnostics: OK
```

Both fits print slope 0.500 and R2 about 0.667; set II follows a smooth curve (residual curvature -1.00, against -0.25 for set I) and a line is the wrong model. **Always inspect residuals**: against fitted values, against each predictor, against time. Plot them when a plotting route exists; otherwise measure a structure statistic as above and report it.

## Method and numerics

| Case | Do |
|------|----|
| One predictor | closed form in centred form (above), no normal equations |
| Several predictors | QR or SVD least squares; normal equations square the condition number |
| Collinear predictors | check cond of the design matrix; drop or combine predictors, or use ridge |
| Intercept | include it unless the physics forces the line through zero |
| Very different scales | centre and scale before judging conditioning |

Matrix routines: Bun route is the checked LU in science-numerics (`linear-solve-check`) or `ml-matrix`; the stdlib has none. QR/SVD least squares and a full table of coefficients with standard errors are in the optional tier ([uv-tier.md](uv-tier.md)); without uv, state `not verified - needs uv for statsmodels`.

## Inference on coefficients

- Standard errors assume independent, equal-variance errors; with autocorrelated or heteroscedastic residuals they are wrong. Bootstrap pairs (or blocks, for time order) when in doubt ([resampling.md](resampling.md)).
- A coefficient interval that includes zero is not evidence of no effect; say what size of effect the interval excludes.
- R2 always rises with predictors; compare models out of sample, not by R2.
- Extrapolating beyond the observed range is a different claim from interpolating; mark it.

## Generalised models

Counts, proportions and positive skewed outcomes call for a GLM (Poisson, logistic, gamma) fitted by iteratively reweighted least squares. No verified Bun route; write the model in the optional tier or report `not verified`. Never fit a linear model to a 0/1 outcome and read its coefficients as probabilities without saying so.

## Checklist before reporting

1. Residuals inspected, structure statistic reported.
2. Influential points checked (refit without the top few; the slope must not move materially).
3. Interval for each reported coefficient, with method and seed.
4. Out-of-sample error for any model used to predict ([forecast-evaluation.md](forecast-evaluation.md)).
