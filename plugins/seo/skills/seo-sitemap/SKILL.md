---
name: seo-sitemap
description: Use when analyzing or generating XML sitemaps and robots.txt. Not for redirect analysis (seo-redirects).
---

<objective>
Fetches and validates `/sitemap.xml` (or sitemap index) via `scripts/parse-sitemap.ts`, cross-checks URL coverage against crawled pages to detect orphan URLs (in sitemap but not linked) and missing URLs (linked but not in sitemap), and covers the special sitemap types — sitemap-news.xml for publishers (last-48h articles only), sitemap-image.xml, sitemap-video.xml — plus best practices (50,000 URL / 50 MB cap per sitemap, no nested sitemap indexes, no HTML sitemap submission, real `<lastmod>` dates in W3C Datetime with a time zone when a time is given, HTTPS absolute URLs, robots.txt sitemap reference). Templates in `templates/sitemap/` and `templates/robots/`.
</objective>

# Sitemap

## Workflow

1. Fetch `/sitemap.xml` (or sitemap index)
2. Run `scripts/parse-sitemap.ts` → validate structure
3. Cross-check URL coverage vs crawled pages
4. Detect orphan URLs (in sitemap but not linked)
5. Detect missing URLs (linked but not in sitemap)
6. Check by hand what the script does not: nested index files, an HTML sitemap listed as a submitted sitemap, `<lastmod>` values with a time but no time zone

## Best Practices

- Max 50,000 URLs or 50 MB (uncompressed) per sitemap; above that, split and submit a sitemap index (gzip is optional, the 50 MB limit still applies to the uncompressed file)
- A sitemap index lists individual sitemaps only: nested sitemap index files (an index that references another index) are not supported. A sitemap index holds up to 50,000 `<loc>` entries, and up to 500 index files can be submitted per site in Search Console
- An HTML sitemap (a normal page linking your important pages) helps visitors, but it is not a sitemap format and cannot be submitted in Search Console
- `<lastmod>` actual modification date of the page (not the generation date); Google uses it only if it is consistently and verifiably accurate
- `<lastmod>` format is W3C Datetime: a date alone (`2026-02-21`, read as midnight UTC) is valid; if a time is given, a time zone offset is required (`2026-02-21T18:00:15+00:00`), otherwise the value is treated as invalid
- `<priority>` and `<changefreq>` are ignored by Google
- HTTPS only, absolute URLs, UTF-8, entity-escaped values
- Hand-written XML: edit in a plain text editor, not a word processor (curly quotes break XML parsing)
- Reference in `robots.txt`: `Sitemap: https://example.com/sitemap.xml`

Sources (read 2026-12-12): https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap, https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps, changelog entries 2026-11-27 and 2026-12-07 at https://developers.google.com/search/updates

## Special Sitemaps

- **News** (publishers): `sitemap-news.xml`, only articles from last 48h
- **Image**: `sitemap-image.xml` with `<image:image>` tags
- **Video**: `sitemap-video.xml` with `<video:video>` tags

## Templates

- `templates/sitemap/sitemap.xml`
- `templates/sitemap/sitemap-news.xml`
- `templates/sitemap/sitemap-image.xml`
- `templates/robots/robots-saas.txt`
- `templates/robots/robots-ecommerce.txt`
