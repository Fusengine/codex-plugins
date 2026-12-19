# Template: Google Ads Audit

Copy to `marketing/audits/YYYY-MM-DD-google.md`, in the owner's language. Method: [audit.md](../audit.md).

```markdown
# Google Ads audit, YYYY-MM-DD

**Answer.** <Does it pay? The first thing to change.>

Account:            Period:            Currency:
Sources: <queries or files, date read>        Not seen: <...>

## The money
| | Cost | Conversions (Google) | Cost each | Allowed |
|---|---|---|---|---|
| Our own name | | | | - |
| Everything else | | | | |
| Total | | | | |

Ledger for the same days: <results>. Gap explained by: <...>

## Facts
| Finding | Figure and source | Chance could explain it? |
|---|---|---|

## Paid for nothing
| Group of searches or place | Cost in 30 days | Action |
|---|---|---|

## What Google decides alone
| Setting | State | Chosen by someone? | Proposal |
|---|---|---|---|

## Hypotheses
- <what we think, what would confirm it>

## Changes, in order
| # | Change | Where to click | Expected, with its uncertainty | Read again on |
|---|---|---|---|---|

## Missing
-
```

## Filled extract (invented data)

```text
Answer   It pays, less than it seems. Without your own name, a booking costs 30 EUR, for a limit
         of 26. First change: stop paying for people looking for pottery to buy.

Own name          60 EUR | 15 | 4 EUR
Everything else  390 EUR | 13 | 30 EUR | 26 EUR
Total            450 EUR | 28 | 16.07 EUR

Nothing  "pottery shop", "plates", "clay to buy": 96 EUR, no booking. Negatives: 11 forms listed below
Alone    Final URL expansion on since March, chosen by nobody. 12% of clicks land on the "Careers" page

Expected Without these 96 EUR, the same 13 bookings cost 22.62 EUR. With 13 bookings a month the
         figure will move a lot: read again on 15 February, not before.
```
