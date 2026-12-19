---
name: analytics-setup
description: Analytics setup for SEO and GEO
---

# Analytics Setup (SEO + GEO)

**Tracking both traditional SEO and AI visibility.**

## Google Analytics 4

```javascript
// GA4 Setup
gtag('config', 'G-XXXXXXXXXX');

// Custom events for GEO
gtag('event', 'ai_referral', {
  platform: 'ChatGPT',
  query: 'best SEO tools'
});
```

---

## Google Search Console

```bash
# Key Reports
1. Performance → Queries (keyword tracking)
2. Performance → Pages (top content)
3. Index Coverage (crawl issues)
4. Core Web Vitals (UX metrics)
5. Enhancements → Structured Data
6. Generative AI performance reports (AI Overviews, AI Mode, Discover): impressions (since 2026-06-03), clicks and average CTR (since 2026-12-01)
7. Insights → Queries leading to your site → Generative AI features card: AI query groups and impression share (since 2026-12-01, gradual rollout)
```

Sources: https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports (2026-06-03), https://developers.google.com/search/blog/2026/12/search-generative-ai-insights (2026-12-01).

### UK traffic from Google generative AI features

Clicks from AI Overviews, AI Mode and generative AI features in Discover by users in the United Kingdom carry `googsrc=ai-uk` on the landing URL. Filter on the query parameter key `googsrc` with value `ai-uk` in the analytics tool or server logs, and make sure redirects do not strip it before the tag fires. It is not added to Google Ads links and covers the UK only, so use the Search Console reports for the full picture. Source: https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic (read 2026-12-12).

---

## Tracking Dashboard

| Metric | Source | Frequency |
|--------|--------|-----------|
| **Organic Traffic** | GA4 | Daily |
| **Keyword Rankings** | Ahrefs | Weekly |
| **AI Citations** | OmniSEO | Weekly |
| **Core Web Vitals** | Search Console | Monthly |
| **Backlinks** | Ahrefs | Monthly |

---

## UTM Parameters

```bash
# Track AI referrals
?utm_source=chatgpt&utm_medium=ai&utm_campaign=geo

# Track featured snippets
?utm_source=google&utm_medium=organic&utm_campaign=featured_snippet
```
