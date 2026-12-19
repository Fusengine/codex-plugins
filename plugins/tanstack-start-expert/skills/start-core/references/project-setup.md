---
name: project-setup
applies-to: "**/vite.config.ts, **/rsbuild.config.ts, **/tsconfig.json, **/package.json"
description: Install and configure TanStack Start - dependencies, Vite/Rsbuild plugin, tsconfig, package.json
when-to-use: scaffolding a project, wiring the build tool, fixing tsconfig or plugin config
keywords: setup, install, vite, rsbuild, tanstackStart, plugin, tsconfig, package.json
priority: high
related: project-anatomy.md, common-mistakes.md, templates/minimal-project.md
---

# Project Setup — TanStack Start

> Reference/explanation only — new projects are scaffolded with the official CLI (start-core 'Scaffolding Shortcut'); never hand-write the scaffold.

Load when installing Start or configuring the build tool. Targets
`@tanstack/react-start` v1.170.1 (peer deps: `vite >=8`, `react >=18 || >=19`;
engines `node >=22.12.0`).

## 1. Install Dependencies

```bash
# Runtime
npm i @tanstack/react-start @tanstack/react-router react react-dom

# Build tool + React integration (Vite)
npm i -D vite @vitejs/plugin-react

# TypeScript
npm i -D typescript @types/react @types/react-dom @types/node
```

(`@vitejs/plugin-react-swc` is an accepted alternative to `@vitejs/plugin-react`.)

> Patched minimum: new projects take the current `@tanstack/react-start` (1.170.1).
> An existing app must be on 1.168.60 or later (reflected XSS in server-function
> responses, GHSA-qx66-fv34-fjm8). Every advisory and its fixed version:
> `start-server-functions/references/security.md`.

## 2. package.json

```json
{
  "type": "module",
  "scripts": {
    "dev": "vite dev",
    "build": "vite build"
  }
}
```

## 3a. Vite Config (default)

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'

export default defineConfig({
  server: { port: 3000 },
  resolve: { tsconfigPaths: true },
  plugins: [
    tanstackStart(), // Must come before react()
    viteReact(),
  ],
})
```

> Order is load-bearing: `tanstackStart()` before `viteReact()`. Reversed, route
> generation and server-function compilation fail.

## 3b. Rsbuild Config (variant)

Start supports Rsbuild as an alternative bundler. The plugin is imported from the
`plugin/rsbuild` entry:

```ts
// rsbuild.config.ts
import { defineConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'
import { tanstackStart } from '@tanstack/react-start/plugin/rsbuild'

export default defineConfig({
  server: { port: 3000 },
  plugins: [pluginReact(), tanstackStart()], // order as in the official Rsbuild setup
})
```

Install with `npm i -D @rsbuild/core @rsbuild/plugin-react`; scripts become
`rsbuild dev` / `rsbuild build`.

> With Rsbuild, the public env prefix is `PUBLIC_` (not `VITE_`). See the
> `start-execution-model` skill for env-variable rules.

## 4. tsconfig.json

Minimum recommended compiler options:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ES2022",
    "skipLibCheck": true,
    "strictNullChecks": true
  }
}
```

> Do not enable `verbatimModuleSyntax` — it causes server bundles to leak into
> the client bundle.

## 5. Testing with Vitest (experimental)

Since `@tanstack/react-start` 1.170.0 the Start Vite plugin also works inside a
Vitest config, and it needs **Vitest 5.1.1 or later** (`npm i -D vitest`). Start's support for test
runners is documented as experimental and subject to change.

```ts
// vitest.config.ts (or the app's vite.config.ts)
import { defineConfig } from 'vitest/config'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [tanstackStart(), viteReact()],
  test: { environment: 'node' }, // node = server code; jsdom, happy-dom or browser mode = client code
})
```

- The plugin compiles `createServerFn`, `createIsomorphicFn`, `createServerOnlyFn`,
  `createClientOnlyFn` and the server-only route options as the app does; it sets
  up no dev server, preview server or build.
- A project needs no router entry and no routes; a package that only uses Start's
  compile-time APIs works too.
- The route tree is generated once when Vitest starts (only with a router entry
  and a routes directory), not while Vitest watches. A test run never writes
  route files.
- Only the default Vitest mode `test` counts as a test run; `--mode staging` sets
  up the dev server as usual.

Sources: https://tanstack.com/start/latest/docs/framework/react/guide/testing and
https://github.com/TanStack/router/releases/tag/%40tanstack%2Freact-start%401.170.0

---

## Verify

```bash
npm run dev   # → http://localhost:3000
```

On first run the plugin generates `src/routeTree.gen.ts`. If it is missing,
confirm plugin order and that `src/routes/__root.tsx` exists.

Next: `project-anatomy.md` for the file tree, or `templates/minimal-project.md`
for every file ready to paste.
