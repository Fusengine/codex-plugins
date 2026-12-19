# Template: Page Tests and Hypotheses

Copy to `marketing/campaigns/<campaign>/page-tests.md`. Method: [test-backlog.md](../test-backlog.md).

```markdown
# Page: <address>

Starting point: <visits>, <actions>, <rate>, from YYYY-MM-DD to YYYY-MM-DD, source: <file>

## Ideas
| # | Change | Reach 1-3 | Evidence 1-3 (which) | Ease 1-3 | Score | Kind: repair, improve, test | State |
|---|---|---|---|---|---|---|---|

## <#>. <short name>
Because <what we saw, with its source>,
we believe that <change>
will make <which visitors> <do what>.

Judged on:                      Guardrail:
From YYYY-MM-DD to YYYY-MM-DD, whole weeks
Way: before and after | comparison test, number needed: <n per version>
Decision written in advance: keep if <...>, go back if <...>

Result: <figures, both sides>
What else changed meanwhile:
Decision:                       Lesson:
```

## Filled extract (invented data)

```text
Starting point  1,240 visits, 22 bookings, 1.8%, November 2026, export of 2026-12-01

Because 9 of 14 messages received ask for the price, and it is only at step 3,
we believe that showing "45 EUR, clay and firing included" under the title
will make phone visitors go on to the dates.

Judged on   bookings. Guardrail: cancellations
Way         before and after, four whole weeks (22 bookings a month: no test possible)
Keep if     bookings at the same level or higher and fewer messages about the price
Go back if  clearly fewer bookings at equal traffic
```
