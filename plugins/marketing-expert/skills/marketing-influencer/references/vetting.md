---
name: vetting
description: Checking that a creator's audience is real, close to the customer and safe for the business - what to read for free, what to ask the creator, paid tools, the shortlist
when-to-use: Before contacting a creator, and again before paying
---

# Check a Creator

Verified: 2026-12-12 | Refresh: 90d | Sources: method of this plugin; tool names from https://github.com/superdesigndev/treg (`src/treg/catalog/influencersclub.yaml`). The order of checks was informed by `influencer-marketing` in https://github.com/coreyhaines31/marketingskills (MIT)

## Free reading, ten minutes per person

Open the last 12 posts, not the best ones.

| Look at | Good sign | Doubt |
|---|---|---|
| Comments | People ask precise questions, the creator answers | Emojis alone, the same words, same accounts everywhere |
| Views compared from one video to the next | Regular, with a few peaks | One huge peak, almost nothing around it |
| Followers against views | Views in proportion over several posts | Many followers, very few views |
| Where the public lives | Places and language of the comments match your customers | Another country |
| Partnerships | Few, coherent, disclosed | A different brand every two days, or nothing disclosed |
| Subject | They already talk about what you sell | You would be an exception on their account |
| Last year's posts | Nothing the business would not want next to its name | Insults, discrimination, dangerous advice |

No universal "good engagement rate": compare the candidates with one another, at similar sizes.

Undisclosed partnerships are a reason to refuse, or at least a condition to set before anything else: their fault becomes yours.

## Ask the creator

Serious creators have it ready. Ask for recent captures from their own statistics:

1. The countries and cities of their public, ages.
2. Views and reach of the last ten posts of the planned format.
3. Two partnerships, and what could be said about their results.
4. Price, deadline, number of corrections included, price for use in ads.

A refusal of points 1 and 2 ends the discussion.

## Paid tools

Only for the three to five left, and only if a doubt remains that money can lift. Treg's catalog has an intelligence provider for creators: `influencersclub.creators.search` (billed per creator returned: set a small `limit`), `influencersclub.creators.posts`, `influencersclub.creators.enrich.analytics` (audience), `influencersclub.creators.audience.overlap`. Read each price with `catalog_get` first and pass `max_cost_usd`. Their audience figures are estimates: label them `third-party` ([data-provenance.md](../../marketing-research/references/data-provenance.md)).

A call that ends with a delay error may still be billed: look at `call_result` before repeating it.

## Shortlist

```markdown
| Creator (link) | Network, followers | Median views, last 12 | Public: where, who | Fits because | Doubt | Asked price | Keep? |
|---|---|---|---|---|---|---|---|
```

Median, not average. Note the date of the reading: these figures move quickly.
