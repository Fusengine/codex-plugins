# fuse-astro

Expert Astro 7 with Islands Architecture, Content Layer API, Server Actions, Server Islands, and multi-framework integration.

## Agents

| Agent | Description |
|-------|-------------|
| `astro-expert` | Complete Astro development |

## Skills

| Skill | Description |
|-------|-------------|
| `astro-7` | Core framework, routing, output modes, middleware, CSP, Live Content Collections |
| `astro-content` | Content Layer API, collections, loaders, MDX |
| `astro-actions` | Server Actions, defineAction, forms |
| `astro-islands` | Client/Server Islands, hydration directives |
| `astro-integrations` | React, Vue, Svelte, Solid, Alpine, Preact, Lit, Qwik |
| `astro-seo` | Meta tags, Open Graph, JSON-LD, sitemap, RSS |
| `astro-assets` | Image optimization, Fonts API |
| `astro-db` | Astro DB, libSQL, Turso |
| `astro-deployment` | Cloudflare, Vercel, Netlify, Node adapters |
| `astro-starlight` | Documentation theme, Pagefind, plugins |
| `astro-styling` | Tailwind, UnoCSS, scoped CSS, CSS Modules |
| `astro-security` | CSP, security headers, nonces |
| `astro-i18n` | Routing strategies, hreflang, translations |
| `solid-astro` | SOLID principles for Astro |

## MCP Servers

- Astro Docs (official documentation)
- Context7 (documentation)
- Exa (web search)
- Sequential Thinking
- shadcn (component registry)
- Gemini Design (frontend generation)

## SOLID Rules

- Files respect `FUSE_SOLID_MAX_LINES` (the hook's ceiling)
- Interfaces in `src/modules/[feature]/src/interfaces/`, shared ones in `src/interfaces/`
- JSDoc mandatory
- Business logic in the module's `services/`, or `src/lib/` when shared, not in pages
