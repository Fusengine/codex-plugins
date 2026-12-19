---
name: llm-crawlability
description: LLM crawlability and technical SEO
---

# LLM Crawlability & Technical SEO for AI

**Making content accessible to AI crawlers and language models.**

## AI Crawlers 2026

| Crawler | User-Agent | Platform |
|---------|------------|----------|
| **GPTBot** | `GPTBot/1.0` | OpenAI (ChatGPT) |
| **Google-Extended** | `Google-Extended` (robots.txt token) | Google (limits training and grounding of certain generative AI products such as the Gemini app; not a ranking signal; does not affect inclusion or ranking in Search, nor grounding in Search generative AI features) |
| **CCBot** | `CCBot/2.0` | Common Crawl (research) |
| **ClaudeBot** | `ClaudeBot/1.0` | Anthropic (Claude) |

---

## Robots.txt for AI

```
# Allow traditional search engines
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

# Control AI training crawlers
User-agent: GPTBot
Allow: /blog/
Disallow: /private/

User-agent: Google-Extended
Allow: /

User-agent: CCBot
Disallow: /
```

**Best Practice 2026**: Allow AI crawlers unless sensitive content.

### Google controls (read 2026-12-12)

Google manages Search generative AI features (AI Overviews, AI Mode, generative AI features in Discover), model training and other grounding independently. Sources: https://developers.google.com/search/docs/fundamentals/gen-ai-controls, https://support.google.com/webmasters/answer/16908024

| Goal | Control |
|------|---------|
| Opt out of Search generative AI features only | Search generative AI control in Search Console settings (does not affect training) |
| Limit training and grounding on other Google generative AI products | Disallow `Google-Extended` in robots.txt (no effect on Search inclusion or ranking) |
| Limit snippets or exclude a passage from AI Overviews and AI Mode | `nosnippet`, `max-snippet`, `data-nosnippet` |
| Keep a page out of Search entirely, including generative AI features | `noindex` |

---

## Technical SEO for LLMs

### 1. Core Web Vitals (Still Critical)

```bash
# Google: good Core Web Vitals align with what its ranking systems reward
- LCP < 2.5s
- INP < 200ms
- CLS < 0.1
```

Source: https://developers.google.com/search/docs/appearance/core-web-vitals (read 2026-12-12). Google's generative AI features in Search are rooted in its core ranking and quality systems (https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

---

### 2. Structured Data (Critical)

```json
# LLMs extract JSON-LD easily
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "...",
  "author": "..."
}
```

---

### 3. Clean HTML Hierarchy

```html
<!-- ✅ Good: Semantic HTML -->
<article>
  <header>
    <h1>Main Title</h1>
  </header>
  <section>
    <h2>Section Title</h2>
    <p>Content...</p>
  </section>
</article>

<!-- ❌ Bad: Div soup -->
<div class="article">
  <div class="title">Main Title</div>
  <div class="section">
    <div class="heading">Section Title</div>
  </div>
</div>
```

---

### 4. Mobile-First (Mandatory)

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

Google indexes mobile-first, and its Search generative AI features retrieve pages from that Search index (grounding), so the mobile version is what they can use. Sources: https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing, https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

---

## Sitemap for AI

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/blog/seo-guide-2026</loc>
    <lastmod>2026-01-18</lastmod>
  </url>
</urlset>
```

Include an accurate `<lastmod>` (Google ignores `<priority>` and `<changefreq>`; see `skills/seo-sitemap/SKILL.md` for the date format).

---

## Content Accessibility

### 1. Text-Based Content

```markdown
✅ Accessible: Plain text, HTML, Markdown
❌ Inaccessible: PDF scans, images with text, Flash
```

### 2. No Login Walls

```
❌ Content behind login: Not crawlable
✅ Public preview + "Read more": Crawlable
```

### 3. No JavaScript-Only Content

```html
<!-- ❌ Bad: Content in JS only -->
<div id="content"></div>
<script>
  document.getElementById('content').innerHTML = 'SEO Guide...'
</script>

<!-- ✅ Good: HTML with JS enhancement -->
<div id="content">
  <p>SEO Guide 2026: Complete tutorial...</p>
</div>
```
