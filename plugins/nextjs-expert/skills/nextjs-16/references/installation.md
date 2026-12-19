---
name: installation
description: Setup and installation guide for Next.js 16 projects with TypeScript and Turbopack
when-to-use: starting new project, upgrading from v14/v15, setting up TypeScript
keywords: setup, init, project creation, environment variables, requirements
priority: high
---

# Next.js 16 Installation

## When to Use

- Starting a new Next.js 16 project
- Upgrading from Next.js 14/15
- Setting up TypeScript configuration
- Configuring environment variables

## Why Next.js 16

| Feature | Improvement |
|---------|-------------|
| Turbopack | Default bundler, 2-5x faster builds |
| Cache Components | Explicit caching with `use cache` |
| React Compiler | Automatic memoization |
| proxy.ts | Clearer network boundary for redirects, headers and optimistic checks |

## New Project

```bash
bunx create-next-app@latest my-app
cd my-app
bun dev
```

Since 16.4, `create-next-app` enables Cache Components by default (`cacheComponents: true` in `next.config.ts`), plus experimental agent feedback.

## Upgrade Existing Project

```bash
# Automatic with codemod (recommended)
bunx @next/codemod@canary upgrade latest

# Manual upgrade
bun add next@latest react@latest react-dom@latest
bun add -D @types/react @types/react-dom
```

## Requirements

| Requirement | Version |
|-------------|---------|
| Node.js | 20.9+ (LTS) |
| TypeScript | 5.1.0+ |
| Chrome/Edge | 111+ |
| Firefox | 111+ |
| Safari | 16.4+ |

## TypeScript 7

TypeScript 7 does not provide the TypeScript 6 JavaScript compiler API (7.1 ships a new, different one), so Next.js type checks `next build` with the project-local `tsc` CLI by default (supports TypeScript 6 and enables TypeScript 7):

```bash
bun add -D typescript@^7
```

Opt out of the CLI checker with `experimental.useTypeScriptCli: false`; with TypeScript 7 the build then exits, because the compiler API is unavailable. The option is experimental. Caveats:

- `tsc` prints its own diagnostics: no Next.js code frames or error rewriting.
- It checks the whole project selected by `tsconfig`, test files and `.next/dev/types` included; `next build --debug-build-paths` does not narrow that set (it warns).
- `typescript.tsconfigPath` selects the project passed to `tsc`; `typescript.ignoreBuildErrors` skips the check, CLI included.
- This is the Next.js side only: other tools of the stack (Prisma, for example) state their own TypeScript support, see the `prisma-7` skill.

Sources: https://nextjs.org/docs/app/api-reference/config/typescript, https://nextjs.org/docs/app/api-reference/config/next-config-js/useTypeScriptCli

## package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

## next.config.ts

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Turbopack is default, no config needed
  reactCompiler: true,      // Enable React Compiler (needs babel-plugin-react-compiler)
  cacheComponents: true     // Enable Cache Components
}

export default nextConfig
```

## Environment Variables

```bash
# .env.local
DATABASE_URL=postgresql://...
NEXT_PUBLIC_API_URL=https://api.example.com
```

## TypeScript Configuration

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "strict": true,
    "moduleResolution": "bundler",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## Verify Installation

```bash
bun dev
# Open http://localhost:3000
```
