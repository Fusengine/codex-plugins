---
name: seo-geo
description: Use when optimizing for AI search engines (GEO) — AI Overviews, ChatGPT, Perplexity, Claude, Gemini, Copilot readiness.
---

<objective>
Covers Generative Engine Optimization (GEO) 2026 for the six target AI engines (Google AI Overviews, ChatGPT with web search, Perplexity, Claude with web search, Gemini, Bing Copilot). Documents the `scripts/geo-score.ts` LLM-readiness scoring (0-100 across 10 weighted signals), quantified impact data (statistics/authoritative citations/expert quotes boost AI visibility up to +40%; keyword stuffing costs -10%), the recommended content structure for LLM extraction, and llms.txt placement (ignored by Google's crawlers, useful for other LLMs). Distinct from seo-featured-snippets (position-0 HTML recipes) and seo-entity (the schema/salience signals that feed AI citations).
</objective>

# GEO — Generative Engine Optimization 2026

## Target Engines

- **Google AI Overviews** (formerly SGE)
- **ChatGPT** with web search
- **Perplexity**
- **Claude** with web search
- **Gemini**
- **Bing Copilot**

## LLM-Readiness Score (0-100)

`scripts/geo-score.ts` checks:

| Signal | Points |
|--------|--------|
| Quick answer in first 100 words | 15 |
| Direct H2 questions ("What is X?") | 10 |
| Tables/lists for comparable data | 10 |
| Citations with dates + sources | 15 |
| Statistics with attribution | 10 |
| Author bio with credentials | 10 |
| Schema.org markup | 10 |
| Updated date < 12 months | 10 |
| llms.txt present | 5 |
| No JS-only content (SSR) | 5 |

## Quantified Impact (Princeton / 2026 studies)

GEO techniques boost AI visibility by up to **+40%**. Ranked by impact:

| Technique | Visibility |
|-----------|-----------|
| Adding statistics | +40% |
| Citing authoritative sources | +40% |
| Quoting experts | +28% |
| Improving text fluency | +15–30% |
| Keyword stuffing | **-10%** (worse than baseline) |

AI Overviews cite **~13 sources on average** per answer (2026); 59.6% of citations come from URLs outside the top-20 organic results.

## Content Structure for LLMs

```markdown
# <Topic>

**Quick answer** (40-60 words, factual, no fluff)

## What is <topic>?
Definition paragraph...

## Why does it matter?
Stats with sources...

## How to <task>?
Numbered steps...

## Comparison
| X | Y |
|---|---|

## FAQ
- Q: ...
- A: ...
```

## llms.txt

**No effect on Google Search**: Google clarified on 2026-06-15 that it is not needed and neither helps nor hurts visibility or rankings (https://developers.google.com/search/docs/fundamentals/ai-optimization-guide#mythbusting). Optional only for other services/LLM tools that read it; the 5 pts in the score reflect non-Google tooling, never Google ranking. Place at site root: `https://example.com/llms.txt`
```
# Site Name
> One-line description

## Pages
- [Homepage](https://example.com/): description
- [Docs](https://example.com/docs/): description
```

## Google controls, measurement and favorites (read 2026-12-12)

- **Controls**: Google's Search generative AI control (Search Console settings) opts a site out of AI Overviews, AI Mode and generative AI features in Discover without affecting training; `Google-Extended` in robots.txt limits training and grounding on other Google AI products and is not a ranking signal; `nosnippet`, `max-snippet`, `data-nosnippet` limit what AI Overviews and AI Mode can use; `noindex` removes the page from Search entirely. Source: https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- **Measurement**: Search Console generative AI performance reports show impressions (since 2026-06-03), clicks and average CTR (since 2026-12-01) for AI Overviews, AI Mode and Discover; the Insights report groups AI queries and shows impression share (since 2026-12-01, gradual rollout). Sources: https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports, https://developers.google.com/search/blog/2026/12/search-generative-ai-insights
- **UK traffic**: clicks from Search generative AI features by users in the United Kingdom add `googsrc=ai-uk` to the landing URL; it is absent elsewhere and from Google Ads links, so it covers only part of the AI traffic. Source: https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic
- **Favorites** (formerly "preferred sources", renamed 2026-12-01): a site that readers add as a favorite is more likely to show with a "Favorite" badge in Top Stories and as a supporting link in AI Mode and AI Overviews. For AI Mode and AI Overviews only, the site must be included in Search generative AI features (Search Console control); Top Stories has no such condition. In all cases only domain-level or subdomain-level sites are eligible (not a subdirectory). Button, copyable: `<div google-favorites-btn data-label="source"></div>` (`data-label` takes `default`, `source` or `creator`); old `google-add-preferred-source-btn` buttons keep working. Source: https://developers.google.com/search/docs/appearance/favorites
- **Generative AI features** now also carry the ecosystem carousel (AI Mode, 2026-12-03) and the aggregator and supplier units (AI Mode and AI Overviews, 2026-12-04); Google's guide still frames "GEO/AEO" as SEO (https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

## References

- `seo-entity` — entity signals + schema that drive AI citations
- `skills/seo/04-geo-2026/` (ai-platforms, citation-strategies, content-structure, llm-crawlability, zero-click-optimization)
- `skills/seo/08-measurement/share-of-model.md`
