# Template: Tracking Plan

Copy to `marketing/tracking/plan.md`. It is the contract between marketing and whoever writes the code. No token in it. How to choose: [pixels-server-events.md](../pixels-server-events.md), how to prove: [verification.md](../verification.md).

```markdown
# Tracking plan: <business>

Updated: YYYY-MM-DD        Site: <url>        Code: <repository or platform>
Ledger (where the result is true):
Countries of the visitors:
Consent: <banner tool>, Google consent mode basic | advanced, chosen by <who>, on <date>

## Events
| Event | Sent exactly when | Value and currency | Id | Counts as |
|---|---|---|---|---|
| purchase | | | | result |
| begin_checkout | | - | - | diagnosis |

## Destinations
| Event | Destination | Name there | Browser / server | Needs consent | Optimised on |
|---|---|---|---|---|---|

## Offline results
Click id kept in:            Sent back by, how often:            "Qualified" means:

## Proof
| Event | Destination | Test date, order | Arrived / once / value / name | Refusal respected | Seen by |
|---|---|---|---|---|---|

## Comparison with the ledger
| Period | Ledger | Analytics | <platform> | Gap explained by |
|---|---|---|---|---|

## Changes
| Date | What changed (site, banner, tag, model) | Figures before and after comparable? |
|---|---|---|
```

## Filled extract (invented data)

```text
Ledger       Booking tool, export "confirmed"
purchase     After the payment provider confirms, sent by the server and the confirmation page
             Value 50.00 EUR, without tax. Id = booking number
Destinations Analytics: purchase, browser. Meta: Purchase, browser + server, same booking number
Proof        2026-12-10, booking 1042: Analytics yes/once/50.00. Meta yes, twice: not ready
             2026-12-11, booking 1043: Meta yes, once after the theme's own pixel was removed
Comparison   1 to 7 Dec: ledger 23, Analytics 18, gap = visitors who refuse
```
