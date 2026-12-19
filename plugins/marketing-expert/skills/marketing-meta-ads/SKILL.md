---
name: marketing-meta-ads
description: Use when auditing, building, changing, pausing or scaling paid campaigns on Meta (Facebook, Instagram, Messenger, Threads) - account audit, rising cost per result, Advantage+ sales, leads or app campaigns, audiences, budgets, bid strategy, learning phase, "why are my Facebook ads not working", "launch a campaign with 500 euros" - from a connected ad account or from an Ads Manager export. Not for connecting the account (marketing-connect), pixel and Conversions API setup (marketing-tracking), ad copy and format specs (marketing-creative), organic posts (marketing-organic-social) or lift and test statistics (marketing-measurement).
---

<objective>
Reads a Meta ad account the way the person paying for it would, separates real problems
from noise, then builds or changes campaigns inside the account, amount and period the
user gave, with a read-back and a way to stop.
</objective>

# Marketing Meta Ads

## Agent Workflow

1. Read `marketing/context.md`: offer, countries, goal, **allowed cost per result**, limits. Read `marketing/accounts.md`: ad account id, server, level. Missing allowed cost: compute it with `marketing-method` if margins are known; otherwise judge the account against its own past and say so.
2. Find the route to the data, first line that works:

| Available | Read with | Change with |
|---|---|---|
| Meta's server `meta-ads` | `ads_get_*`, `ads_insights_*` | `ads_create_*`, `ads_update_entity`, `ads_activate_entity` |
| Treg, Meta Ads connected | `meta-ads.accounts`, `.campaigns`, `.insights`, `meta-ads.x.*` reads | `meta-ads.x.*` actions, at level manage |
| Nothing connected | An export in `marketing/imports/` | The user, in Ads Manager, from your written steps |

3. Past the refresh date of a reference, reopen its source before relying on a limit or a tool name.

Connecting, and the rules for any write, are in `marketing-connect`.

## Which page for which request

| Request | Do |
|---|---|
| "Audit my account", "why does it cost more?" | [audit.md](references/audit.md), then [audit-report.md](references/templates/audit-report.md). Reads only |
| "Create a campaign", "launch with 500 EUR" | Decisions below, then [change-workflow.md](references/change-workflow.md) |
| "Raise, lower, move the budget" | [budget-bidding.md](references/budget-bidding.md), then [change-workflow.md](references/change-workflow.md) |
| "Stop", "pause" | [change-workflow.md](references/change-workflow.md), "Stop" |
| "Who should I target?" | [audiences.md](references/audiences.md) |

## Decisions that change the result

Take them in this order; a later one does not repair an earlier one.

1. **Is the result counted correctly?** Compare Meta's count with the shop, the booking tool or the inbox. If they disagree badly, repair the measurement first: the delivery system learns from that signal.
2. **Objective and optimisation event.** The event closest to the money that still happens often enough. Meta expects about 50 a week per ad set to leave the learning phase ([account-structure.md](references/account-structure.md)).
3. **How many ad sets.** As few as the weekly number of results can feed. For a small budget that is usually one campaign, one ad set, two to five really different ads.
4. **Audience.** Broad with firm limits (place, minimum age, exclusions) before narrow interests.
5. **Budget type.** A firm total means a lifetime budget with an end date.
6. **Creative.** Once 1 to 5 are sound, most of the remaining gain is here: `marketing-creative`.

## What starts spending

| Action | Effect |
|---|---|
| Creating through Meta's server | Nothing: campaign, ad set and ad are paused |
| Creating through Treg | Depends on the `status` sent: send `PAUSED` |
| `ads_activate_entity`, or `status` set to `ACTIVE` | Spends as soon as campaign, ad set and ad are all active and the ad is approved |
| Raising the budget of a live campaign or ad set | Spends more at once |
| Adding an active ad, or moving an end date later, in a live ad set | Spends, or goes on spending |

"Create" leaves everything paused. "Launch" or "activate" covers activation.

## What to say to the business owner

- The answer first: is the money well used, and what is the one thing to change.
- Each figure with its period, currency and who counted it ("counted by Meta", "counted in your shop").
- The range when results are few: "7 sales, too few to say this ad is worse".
- No jargon left unexplained: "learning phase" becomes "Meta is still looking for the right people".
- What you did not touch, and the date to look again.

## Versions

```yaml
marketing-api: "v27.0 is the latest, v25.0 ends 2027-02-23 (changelog read 2026-12-12)"
```

## Reference Guide

| Topic | Reference | When to Consult |
|---|---|---|
| **Structure** | [account-structure.md](references/account-structure.md) | Objective, Advantage+, number of ad sets, learning phase |
| **Audiences** | [audiences.md](references/audiences.md) | Advantage+ audience, custom lists, lookalikes, special categories, EU fields |
| **Money** | [budget-bidding.md](references/budget-bidding.md) | Real maximum of a budget, bid strategy, raising and lowering |
| **Audit** | [audit.md](references/audit.md) | Order of reads, problem or noise, what to change first, audit from an export |
| **Changes** | [change-workflow.md](references/change-workflow.md) | Creating, activating, editing, checking, stopping, undoing |
| **Report** | [audit-report.md](references/templates/audit-report.md) | Writing the audit |

## Best Practices

### DO
- Judge complete weeks, at the level where the budget is set
- Write the value before each change in `marketing/actions.md`: it is the way back
- Give one first change, not twenty recommendations

### DON'T
- Call a winner or a loser on a handful of results
- Follow Meta's opportunity score as a goal: Meta itself says it does not reflect performance
- Edit an ad set still learning, unless it is broken, unlawful, or the user asked for it
- Delete to stop: pause, so that the history stays readable
