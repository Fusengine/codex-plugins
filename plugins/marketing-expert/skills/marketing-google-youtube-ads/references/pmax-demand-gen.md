---
name: pmax-demand-gen
description: Performance Max and Demand Gen - when each is worth it, the settings to decide before launch, what their reports show, how to find where the money went, budgets Google asks for
when-to-use: Creating or auditing Performance Max or Demand Gen, or when the owner asks where an automated campaign spends
---

# Performance Max and Demand Gen

Verified: 2026-12-12 | Refresh: 90d | Sources: https://support.google.com/google-ads/answer/10724817, https://support.google.com/google-ads/answer/15726455, https://support.google.com/google-ads/answer/14337539, https://support.google.com/google-ads/answer/13351809, https://support.google.com/google-ads/answer/16260130, https://support.google.com/google-ads/answer/13695777, https://support.google.com/google-ads/answer/16797388, https://support.google.com/google-ads/answer/14693848

| | Performance Max | Demand Gen |
|---|---|---|
| Shows on | Search, YouTube, Discover, Gmail, Maps, Display | YouTube with Shorts, Discover, Gmail, Maps, Display |
| You choose | Goal, assets, signals | Goal, assets, **audiences**, **channels** |
| Good at | Finding more sales when sales are already counted | Creating demand with images and video |
| Weak at | Explaining itself; it also takes the easy sales | Selling straight away to strangers |

## Performance Max

**Before launch**, decide each line. The defaults are Google's choice, not the owner's.

| Setting | Default | Small business |
|---|---|---|
| Final URL expansion | On: any page of the site can be used | Off, or on with excluded pages |
| Text customization | Google adds texts | On only if someone reads them |
| Generated videos | Google can make some from the images | Supply a real video in the three ratios |
| Brand exclusions | None | **Exclude the business's own name**, or the campaign claims sales that were already coming |
| Negative keywords | None | Account list, and the campaign's own. They act on Search and Shopping only |
| Search themes | Optional, up to 50 per asset group | 5 to 10 real intentions |
| Audience signals | Optional | Customer list and visitors, if consent allows. A signal guides, it does not restrict |
| Bid target | None | The allowed cost, once results come in |

One asset group per real theme: one offer, one page, its images and texts.

An exact keyword identical to the search gives priority to the Search campaign. Phrase, broad and search themes are equal: the stronger ad goes out. If Search is limited by budget, Performance Max takes its searches: look at both together.

**Where did the money go?** The channel performance report gives cost and results per channel since June 2025. Through a query: `segments.ad_network_type` on `campaign`, and `campaign_search_term_view` for the terms ([audit.md](audit.md)). Then ask:

1. What share of the results comes from the business's name? If it was never excluded, the true performance is unknown.
2. Is a channel taking money without results for a month? Search, YouTube, Maps, Gmail and Discover share one budget that Google divides. Only search partners and the Display Network can be given another priority, with a daily amount. Otherwise, work on assets and exclusions.
3. Do total sales in the ledger rise with it, or did Search fall by the same amount?

**Leads.** Automated campaigns find the easiest form to fill. Send qualified leads back before scaling ([pixels-server-events.md](../../marketing-tracking/references/pixels-server-events.md)), and add one filtering question.

## Demand Gen

It replaced Video Action campaigns, and Display campaigns are moving into it (voluntary since June 2026).

- **Budget.** Google asks for at least 5 USD a day, and advises ten times the target cost per conversion each day, or 100 USD a day when no target is set. With an allowed cost of 26 EUR, that is 260 EUR a day: out of reach for many small businesses. Then optimise for an earlier action (a site visit, an add to cart), judge on the ledger, or stay on Search.
- **Audiences.** Visitors and customers first, then lookalikes of buyers, then interests. Optimised targeting goes beyond your choice: decide whether it is on.
- **Channels.** Can be limited, for example to YouTube Shorts for a vertical film. A separate ad group or campaign per channel only if each can be fed.
- **Creative.** Google's marker for each of the three ratios (vertical, square, horizontal): three images and one video, so nine images and three videos. With less, start with the ratio of the channel you chose. Add new ones before removing old ones.
- **Patience.** No verdict before 50 conversions, no change larger than 15% a week, and changing the goal restarts learning: make a new campaign instead.
- **Result.** Many of its conversions come after a view. Show them apart, and look for a movement in searches for the name and in the ledger ([incrementality.md](../../marketing-measurement/references/incrementality.md)).

Sensitive categories (health, alcohol, gambling and others) have limits on channels and audiences: `marketing-compliance`.
