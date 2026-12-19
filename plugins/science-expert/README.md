# science-expert

A **mathematician-physicist** agent that computes and proves, and a **data scientist** agent that analyses the user's own data. Every figure comes from executed code or an official source, never from memory. An agent may invent an algorithm, but it delivers only what it has proven to work. Method knowledge lives in the skills; every result carries its runtime, command and proof.

## Agents

| Agent | Description |
|-------|-------------|
| **math-physics-expert** | Computes, verifies and invents algorithms, numerical methods, simulations, solvers, statistical models and accounting calculations; proves each against a reference with differential, property and official-vector tests; hands production code to the language expert through the lead |
| **data-scientist** | Analyses the user's own data: loads and cleans exports, detects anomalies with a measured false-alarm rate, trains simple models judged on a sealed held-out set, and writes reports where every figure traces to its command; new mathematics goes to `math-physics-expert` |

## Skills

| Skill | Description |
|-------|-------------|
| science-compute-verify | Runtime detection, exact arithmetic, constants with provenance, one proof line per figure |
| science-algorithm-design | Complexity, data structures, graphs, dynamic programming, randomized algorithms, inventing an algorithm with an oracle |
| science-numerics | Floating-point error, conditioning, linear algebra, roots, quadrature, ODEs, tolerances |
| science-units-geodesy | Units and dimensional analysis, coordinate systems and datums, projections, geodesics, time scales |
| science-physics-simulation | Models, 3D rotations, rigid bodies, integrators, conservation checks, validation |
| science-optimization-solvers | LP/MILP, constraint programming, convex and nonlinear optimization, SAT/SMT, certificates |
| science-differential-testing | Reference against production, property and metamorphic tests, test vectors, benchmarks |
| science-security-math | Number theory, entropy, bounds, constant time, crypto test vectors, labelling invented schemes |
| science-accounting | Decimal money, rounding, double entry, tax computation, amortization, depreciation, reconciliation |
| science-statistics-forecasting | Inference with stated uncertainty, regression, resampling, Bayesian estimation, backtested forecasts |
| science-signals-sensors | Sampling, spectra, filter design, noise and calibration, Kalman filters, sensor fusion |
| science-data-preparation | Loading CSV/JSON/logs, schema and time-zone checks, missing values, joins, profiles, provenance, pseudonymisation |
| science-anomaly-detection | Robust baselines, CUSUM and EWMA, isolation forest, thresholds from an alert budget, suspicious-login patterns |
| science-ml-modelling | Logistic regression, naive Bayes, shallow trees, k-NN, k-means segmentation, co-occurrence recommendations, honest evaluation, model card |
| science-data-reporting | Written reports, honest charts, zero-dependency SVG, static HTML dashboard, figure traceability |

SOLID: TypeScript references follow the shared `ts-runtime-bun` skill, Python references the shared `solid-python` skill (no local duplicate).

## Detection

No project file marks a science project: both agents are chosen by the request. Analysis of the user's own data (preparation, anomalies, simple models, reports) goes to `data-scientist`; mathematics, algorithms and calculations go to `math-physics-expert`. `data-scientist` takes its statistical methods (intervals, bootstrap, backtests) from `science-statistics-forecasting` instead of redefining them.

## Proof runtime

uv is optional. The agents use the first runtime that covers the task:

1. Bun + TypeScript with npm libraries (Bun is already required by every fusengine plugin)
2. `python3` standard library (3.9-safe)
3. uv + PEP 723, only if `uv` is already installed, for heavy Python libraries (scipy, sympy, OR-Tools, statsmodels, pyproj)

They never install uv. When a result needs uv and uv is absent, the report says `not verified — needs uv for <library>`.

## Rules of the agents

- Invention is allowed, delivery needs executed proof; an invented cryptographic scheme is labelled "works, attack resistance unproven".
- Accounting rules come from an official source with URL and date, and every accounting output is marked "to be validated by a qualified accountant".
- Production code in a language is handed back to the lead for the language expert.
- Requests are handled within OpenAI's Usage Policies: https://openai.com/policies/usage-policies/

## Out of scope

- Security audits, CVE and secret scanning: `security-expert`.
- Animation easing and springs: `motion-expert`, `design-expert`.
- Marketing attribution and ad-test reading: `marketing-expert`.
- GPU rendering and game engines: `swift-apple-expert`.
- Legal or tax advice that replaces an accountant.
- Deep learning, LLM fine-tuning and GPU training.
- Metrics and log pipelines, PromQL and alert routing: `devops-expert`.

## Installation

Ships with the Fusengine Codex marketplace (plugin `science-expert`); no hook of its own:

```bash
codex plugin marketplace add https://github.com/fusengine/codex.git
~/.codex/.tmp/marketplaces/fusengine-codex/setup.sh
```

## Usage

> "Prove that this scheduling algorithm is correct and measure its complexity."
> "Find the suspicious logins in this export and tell me how many alerts per day to expect."
