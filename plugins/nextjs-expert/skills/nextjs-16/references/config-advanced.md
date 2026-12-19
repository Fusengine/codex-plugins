---
name: config-advanced
description: Advanced configuration with headers, redirects, rewrites, and experimental features
when-to-use: security headers, URL migrations, proxy routing
keywords: headers, redirects, rewrites, next.config.ts
priority: medium
requires: installation.md
related: security.md, proxy.md
---

# Advanced Configuration

## When to Use

- Custom HTTP headers
- URL redirects and rewrites
- Experimental features
- Build output configuration

## Why next.config.ts

| Feature | Purpose |
|---------|---------|
| Headers | Security, CORS |
| Redirects | URL migrations |
| Rewrites | Proxy, URL masking |
| Output | Deployment mode |

## Headers
```typescript
// next.config.ts
const nextConfig = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE' },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
    ]
  },
}
```

## Redirects
```typescript
const nextConfig = {
  async redirects() {
    return [
      { source: '/old/:slug', destination: '/new/:slug', permanent: true },  // 308
      { source: '/docs/:path*', destination: '/documentation/:path*', permanent: false },
    ]
  },
}
```

## Rewrites
```typescript
const nextConfig = {
  async rewrites() {
    return [
      { source: '/api/proxy/:path*', destination: 'https://external-api.com/:path*' },
      { source: '/blog/:slug', destination: '/posts/:slug' },
    ]
  },
}
```

## Experimental Features
```typescript
const nextConfig = {
  cacheComponents: true,          // PPR by default (experimental.ppr removed in v16)
  typedRoutes: true,              // Type-safe routes (stable, top-level)
  experimental: {
    serverActions: { bodySizeLimit: '2mb' },
  },
}
```

## Request Insights (16.5, experimental)
Shows where a slow App Router request spends its time in development: `next dev` keeps the 500 most recent requests in memory, and Next.js DevTools shows the compilation, module loading, data fetching and rendering times of the selected one. Source: https://nextjs.org/blog/next-16-5
```typescript
const nextConfig = {
  experimental: { requestInsights: true },
}
```

## Output Configuration
Never set `distDir` inside `public/` or any other statically served directory: private build artifacts and the Server Action encryption key become downloadable (GHSA-rq6j-fh97-5944). The default `.next` is safe.
```typescript
const nextConfig = {
  output: 'standalone',           // or 'export' for static
  basePath: '/app',
  assetPrefix: 'https://cdn.example.com',
  trailingSlash: true,
  poweredByHeader: false,
  typescript: { ignoreBuildErrors: false },
  // `eslint` option removed in v16 (next lint removed; run ESLint/Biome directly)
}
```
