---
name: installation
description: Astro 7 installation, upgrade from v5/v6, Node requirements
when-to-use: new project, upgrading from Astro 5/6, setting up TypeScript
keywords: setup, init, create, upgrade, node, requirements
priority: high
---

# Astro 7 Installation

## When to Use

- Starting a new Astro 7 project (latest stable: 7.5.1)
- Upgrading from Astro 5/6 (see the official v7 upgrade guide)
- Configuring Node 22.23.4+ environment

## Requirements

| Requirement | Version |
|-------------|---------|
| Node.js | 22.23.4+ (`engines.node >=22.23.4` from 7.4.2 through the current 7.5.1; the floor was 22.12.0 at 7.0 and 22.22.0 at 7.4.0; odd-numbered Node versions unsupported) |
| TypeScript | 5.1+ (5.x or 6.x for `astro check`: `@astrojs/check` 0.9.x peers `typescript ^5 || ^6`) |

## TS7 / `tsgo` Warning

TypeScript 7 (`tsgo`) is now the npm `latest` (7.0.2), but Astro's typecheck tooling does not support it: `@astrojs/check` 0.9.12 peers `typescript ^5.0.0 || ^6.0.0`, and `astro check` under TypeScript 7 fails with an explanatory error (Astro changelog, PR #18053, which points to experimental type-checking with TypeScript 7.1 and `@astrojs/ts-content-mapper`). The Astro 7 build itself passes. Pin `typescript@^6` in projects that run `astro check`, and re-check the changelog before moving to TS 7.

## Patched Minimum (security advisories, checked 2026-12-12)

Run `astro` 7.4.14 or later; the current 7.5.1 includes every fix below. Source: https://github.com/withastro/astro/security/advisories.

| Advisory | Severity | Fixed in |
|----------|----------|----------|
| GHSA-c335-jqf9-8wmc: reflected XSS via data URIs in the image endpoint | medium | `astro` 7.4.14 |
| GHSA-3285-4h5r-3q5x: middleware authorization bypass via double-encoded action names | medium | `astro` 7.4.14 |
| GHSA-r7x2-725f-h4m9: XSS via unescaped object values in JSX and MDX elements | medium | `astro` 7.4.14 |
| GHSA-r3h5-4585-7x3w: `@astrojs/node` image endpoint reads a case-variant sibling of the output directory | low | `astro` 7.4.7 (the fix is in `astro`, not in the adapter) |
| GHSA-26w7-cxv4-gfx2: remote code execution through AVIF image optimization | critical | `astro` 7.2.8 |

Adapter advisories fixed earlier: `@astrojs/node` 11.1.7 (GHSA-m8p5-r7qv-cx4c, SSRF in `/_image`), `@astrojs/netlify` 8.2.4 (GHSA-4233-jc72-56c5), `@astrojs/vercel` 11.0.3 (GHSA-x27w-589x-frm2). Integration advisories also need their own upgrade, not only `astro`: `@astrojs/prism` 4.1.2 and `@astrojs/markdoc` 2.1.2 (GHSA-ff38-p3qj-4pmf), `@astrojs/svelte` 9.1.2 (GHSA-f4j9-crrj-867q), `@astrojs/solid-js` 7.1.2 (GHSA-jmv2-qgxf-f995).

## New Project

```bash
npm create astro@latest my-site
cd my-site
npm run dev
```

## Upgrade Existing Project

```bash
# Recommended: automated upgrade
npx @astrojs/upgrade

# Manual upgrade
npm install astro@latest
```

## Package Scripts

```json
{
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "sync": "astro sync"
  }
}
```
