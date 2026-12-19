---
name: data-provenance
description: The labels that show where each finding comes from, the evidence log, how firmly to word a conclusion, and what personal data to leave out
when-to-use: From the first finding noted, and when writing any conclusion, persona or figure
---

# Where a Finding Comes From

Verified: 2026-12-12 | Refresh: 90d | Sources: https://www.nngroup.com/articles/persona-types/, https://www.nngroup.com/articles/synthetic-users/; labels are a convention of this plugin

The risk is not a hypothesis. It is a hypothesis that becomes a "fact" two files later, then a claim in an ad.

## Labels

| Label | Meaning | Can support |
|---|---|---|
| `own` | Figure from the business's accounts, shop or export | A decision, a claim with its period |
| `customer` | A real customer said or wrote it | A message, a persona line |
| `public` | Page, review or ad anyone can open | A comparison |
| `third-party` | Scraper, estimate tool, survey | A trend, with the name of the source |
| `vendor` | Published by a platform about itself | An idea to test |
| `assumed` | Deduced by the agent or the team | A test, nothing else |

A finding keeps its weakest label. A conclusion drawn from `customer` and `assumed` lines is `assumed`.

## Evidence log

One file per study, `marketing/research/evidence-<subject>.md`, filled while searching:

```markdown
| Id | Finding | Label | Source (link or file) | Period | How many | Read on |
|---|---|---|---|---|---|---|
| E1 | Bought as a gift | customer | imports/reviews.csv | 2026-01 to 2026-11 | 9 of 31 reviews | 2026-12-12 |
| E2 | "Gift" in 2 of 14 active ads | public | Meta Ad Library, FR, <advertiser> | active on 2026-12-12 | 14 ads | 2026-12-12 |
| E3 | Parents look in November | assumed | - | - | - | - |
```

Personas, teardowns and briefs then quote the ids. A line without an id is `assumed`.

## Word it according to the evidence

| Evidence | Write |
|---|---|
| Several sources, same direction | "Customers buy it as a gift (E1, E4)" |
| One source, small number | "Some customers mention a gift (E1: 9 of 31)" |
| Nothing | "We assume that..., to be checked by..." |

Percentages start to mislead with small numbers: write "9 of 31", not "29%". Never extend a finding to "the French" or "women aged 25 to 34" when the source does not say so.

## Generated content

Text produced by a model about "typical customers" is `assumed`, however precise it sounds. No first name, age, photo or quote is added to make a profile feel real: details of that kind are what makes readers believe it. A name such as "The gift buyer" is enough.

## Personal data

- Keep what was said, not who said it. Drop names, handles, photos, links to private profiles.
- Reword a quote if a search would lead back to a private person, unless they agreed.
- Exports with customer data stay in `marketing/imports/`. Copy only counts and anonymous extracts from them.
- No list of people built from profiles or comments.
- Health, beliefs, origin, sexuality, children: do not collect, do not deduce. Questions go to `marketing-compliance`.
