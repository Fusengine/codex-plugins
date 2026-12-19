# science-expert

Two agents on one proof base. The mathematician-physicist computes and proves — algorithms, numerics, units and geodesy, physics simulation, optimization, differential testing, security mathematics, accounting calculations, statistics and signals. The data scientist analyses the user's own data — preparation, anomaly detection, simple models, traceable reports.

## Agents (2)

| Agent | Description |
|-------|-------------|
| `math-physics-expert` | Computes, verifies and invents algorithms and models; every result carries its runtime, command and proof (differential, property and official-vector tests); production code is handed to the language expert through the lead |
| `data-scientist` | Loads and cleans the user's data, detects anomalies with a measured false-alarm rate, trains simple models judged on a sealed held-out set, and writes reports where every figure traces to its command |

## Proof Protocol

Spec → algorithm and complexity → reference implementation on the first available runtime → handoff spec for production code → differential and property tests → measured benchmark → report with the command behind every figure. No number is stated from memory.

## Proof Runtime

| Order | Runtime | Use |
|-------|---------|-----|
| 1 | Bun + TypeScript, npm libraries | Default; Bun is already required by every fusengine plugin |
| 2 | `python3` standard library, 3.9-safe | `decimal`, `fractions`, `math`, `statistics` |
| 3 | uv + PEP 723, only if already installed | scipy, sympy, OR-Tools, statsmodels, pyproj |

uv is never installed by the agents. Without it, a tier-3 result is reported `not verified — needs uv for <library>`. The Codex sandbox blocks outbound network by default: a package download (`bun add`, `uv run`) triggers an approval request.

## Invention Rule

An agent may invent an algorithm; it delivers only with an executed reference, a differential test against a known-good baseline, property tests and measured complexity. An invented cryptographic scheme is labelled "works, attack resistance unproven". Accounting output states the official source (URL and date) and "to be validated by a qualified accountant".

## Skills (15)

| Skill | Description |
|-------|-------------|
| `science-compute-verify` | Runtime detection, exact arithmetic, constants with provenance |
| `science-algorithm-design` | Complexity, graphs, dynamic programming, inventing with an oracle |
| `science-numerics` | Floating-point error, conditioning, linear algebra, ODEs |
| `science-units-geodesy` | Units, datums, projections, geodesics, time scales |
| `science-physics-simulation` | Models, 3D rotations, integrators, conservation checks |
| `science-optimization-solvers` | LP/MILP, CP-SAT, convex, SAT/SMT, certificates |
| `science-differential-testing` | Reference against production, property tests, vectors, benchmarks |
| `science-security-math` | Number theory, entropy, bounds, constant time, crypto vectors |
| `science-accounting` | Decimal money, double entry, tax, amortization, reconciliation |
| `science-statistics-forecasting` | Inference, regression, resampling, backtested forecasts |
| `science-signals-sensors` | Sampling, spectra, filters, Kalman, sensor fusion |
| `science-data-preparation` | Loading, schema and time-zone checks, missing values, joins, profiles, provenance, pseudonymisation |
| `science-anomaly-detection` | Robust baselines, CUSUM and EWMA, isolation forest, alert-budget thresholds |
| `science-ml-modelling` | Simple classifiers, segmentation, recommendations, honest evaluation, model card |
| `science-data-reporting` | Written reports, honest charts, zero-dependency SVG, static HTML dashboard |

## Out of Scope

- Security audits, CVE and secret scanning: `security-expert`.
- Animation easing and springs: `motion-expert`, `design-expert`.
- Marketing attribution and ad-test reading: `marketing-expert`.
- GPU rendering and game engines: `swift-apple-expert`.
- Legal or tax advice that replaces an accountant.
- Deep learning, LLM fine-tuning and GPU training.
- Metrics and log pipelines, PromQL and alert routing: `devops-expert`.

Boundary between the agents: analysis of the user's own data goes to `data-scientist`; mathematics, algorithms and calculations go to `math-physics-expert`. New general statistical methods live in `science-statistics-forecasting`, which both agents load.

Requests are handled within OpenAI's Usage Policies: https://openai.com/policies/usage-policies/

## Detection

No project file marks a science project; the agent is chosen by the request, like `hermes-expert`.

## MCP Servers

- Context7 (documentation)
- Exa (web search)
- Sequential Thinking
- fuse-browser (fast-path fetch of official standards and test vectors)

## SOLID Rules

- TypeScript references follow the shared `ts-runtime-bun` skill, Python references the shared `solid-python` skill
- Plugin ships no hooks of its own

## Installation

Ships with the Fusengine Codex marketplace (plugin `science-expert`):

```bash
codex plugin marketplace add https://github.com/fusengine/codex.git
~/.codex/.tmp/marketplaces/fusengine-codex/setup.sh
```
