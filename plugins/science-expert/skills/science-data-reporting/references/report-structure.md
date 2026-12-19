---
name: report-structure
description: The order of a results report (question, answer first, evidence, uncertainty, limits, next action, sources) and why each part is there
when-to-use: Writing any report, summary or dashboard text from computed results
keywords: report, answer first, executive summary, uncertainty, limits, next action, sources
priority: high
related: traceability.md, chart-choice.md, templates/report-trace-ts.md
---

# Report Structure

**Load when:** results exist and someone has to read them and decide.

Verified: 2026-12-17 | Sources: the structure is built and checked by [report-trace-ts.md](templates/report-trace-ts.md), executed 2026-12-17; the provenance line follows [provenance-format.md](../../science-compute-verify/references/provenance-format.md).

---

## Why this order

The reader asked a question; they read the first lines and often stop. So the answer goes first, with its number and its interval, and everything after it exists to let them check or limit that answer. A report that opens with the method makes the reader dig for the result and invites them to quote a number without its uncertainty.

## The seven parts

| Part | Contains | Test |
|------|----------|------|
| **Question** | the decision the reader faces, in their words | could the reader say "yes, that is what I asked"? |
| **Answer** | one or two sentences: the number, its interval, what to do | readable alone, quoted alone without misleading |
| **Evidence** | why the answer holds: comparison with a baseline, backtest, test result, one or two charts | each claim has a figure with a trace |
| **Uncertainty** | interval level, what widens it, which bound to plan for and why | the reader knows which way an error hurts |
| **Limits** | what the data does not cover, assumptions that would break the answer | names the event that would make it wrong |
| **Next action** | the concrete step and when to re-run | one action, one trigger |
| **Sources** | one provenance line per figure | every number above appears here with its command |

## Writing the answer

- Lead with the decision variable: "Plan for 1284 orders", not "The model predicts".
- Give the interval in the same sentence and say its level: "80 % interval 1190 to 1371".
- If the honest answer is "no better than the baseline" or "not enough data", say exactly that; it is a result.
- One number per idea. A sentence holding four figures is a table in disguise: make it a table.

## Evidence that earns its place

- A comparison against a baseline (naive forecast, previous period, majority class) beats an absolute score: "MASE 0.62 over 6 origins" means something only next to the baseline it beats.
- One chart per claim, chosen by [chart-choice.md](chart-choice.md), titled with the claim or the measure, not "Figure 1".
- Method detail goes after the evidence or in an appendix, in enough detail to re-run: the commands are already in the sources.

## Uncertainty and limits

- Interval, not plus-or-minus of unknown meaning. Name the level (80 %, 95 %) and the method (bootstrap, model-based).
- State asymmetric costs: if running out costs more than surplus, the upper bound is the planning number.
- Limits are specific: "no promotion calendar; a campaign next month would make this forecast too low", not "results may vary".

## Language and numbers

- Sentences live in `i18n/<lang>.json` with figures as `{id}` placeholders (rule 04); a translation never retypes a number, so every language shows the same traced value.
- Write numbers as digits. A number spelled out ("ten months") escapes the trace check: either make it a figure or remove it.
- Units next to the number, same decimals everywhere a figure appears (the figure's `decimals` field decides).

## Length

A decision report fits one screen before the charts. Everything a reader needs to act is in Question, Answer and Next action; the rest is there to be checked.
