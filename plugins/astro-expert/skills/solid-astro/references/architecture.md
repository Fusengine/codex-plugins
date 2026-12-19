---
name: architecture
applies-to: "**/*.astro"
---

# Astro Project Architecture

## Standard SOLID Directory Structure

```text
src/
├── modules/                 # One folder per feature, when the site has features
│   └── shop/
│       ├── components/      # ProductCard.astro, Cart.tsx
│       └── src/
│           ├── interfaces/  # product.interface.ts
│           ├── services/    # product.service.ts (data fetching)
│           └── i18n/        # visible text: en.json, fr.json (one per language, same keys)
│
├── i18n/                    # Shared visible text: en.json, fr.json (namespace "common")
│
├── components/              # Shared UI and page sections (one UI concern each)
│   ├── common/              # Button, Card, etc.
│   ├── home/                # Home page sections
│   ├── blog/                # Content pages (blog, docs)
│   └── nav/                 # Navigation components
│
├── layouts/                 # Page layout wrappers
│   ├── BaseLayout.astro     # Root HTML layout
│   ├── BlogLayout.astro     # Blog post layout
│   └── DocsLayout.astro     # Documentation layout
│
├── pages/                   # Route definitions (composition only)
│   ├── index.astro
│   ├── about.astro
│   ├── blog/
│   │   ├── index.astro
│   │   └── [slug].astro
│   └── [locale]/            # i18n routes (if applicable)
│
├── lib/                     # Shared utilities and data services
│   ├── blog.ts              # Blog data fetching
│   ├── utils.ts             # Shared helpers
│   └── i18n/                # i18n code: translate.ts merges the JSON files (astro-i18n skill)
│
├── interfaces/              # Types shared by several modules
│   ├── content.interface.ts
│   ├── component.interface.ts
│   └── api.interface.ts
│
├── content/                 # Content collections
│   ├── config.ts            # Collection schemas
│   ├── blog/                # Blog posts
│   └── docs/                # Documentation
│
└── styles/                  # Global styles
    ├── global.css
    └── _variables.css
```

## Data Flow

```
Pages (composition)
  └── Components (UI)
        └── Layouts (structure)
              └── the module's services/, or shared lib/ (data services)
                    └── content/ or API
```

## Module Boundaries

| Boundary | Rule |
|----------|------|
| Pages → Components | OK |
| Components → lib/ | OK |
| Components → Components | OK (only for composition) |
| Pages → lib/ | OK |
| lib/ → lib/ | OK |
| Module → shared `components/`, `lib/`, `interfaces/` | OK |
| Module → another module | Forbidden |
| lib/ → a module | Forbidden |
| Components → Pages | Forbidden |
| lib/ → Components | Forbidden |
| Pages → Content directly | Forbidden (use the module's services/, or lib/) |

## Naming Conventions

- Components: `PascalCase.astro` (e.g., `BlogCard.astro`)
- Pages: `kebab-case.astro` (e.g., `getting-started.astro`)
- Services: `camelCase.ts` (e.g., `blogService.ts` or `blog.ts`)
- Interfaces: `camelCase.interface.ts` (e.g., `content.interface.ts`)
- Styles: `kebab-case.css` (e.g., `global.css`)
