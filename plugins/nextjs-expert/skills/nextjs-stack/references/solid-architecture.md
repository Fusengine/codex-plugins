# SOLID Architecture

### Project Structure

```
src/
├── app/                    # Route handlers only
│   ├── [locale]/          # i18n routing
│   ├── api/               # API routes
│   └── layout.tsx         # Root layout
├── modules/
│   ├── cores/             # Shared infrastructure
│   │   ├── i18n/          # Shared text <lang>.json, routing, loader (nextjs-i18n)
│   │   ├── shadcn/        # UI components
│   │   ├── lib/           # Utilities (cn, etc.)
│   │   └── db/            # Prisma client
│   ├── auth/              # Authentication module
│   └── [feature]/         # Feature modules
└── proxy.ts               # Redirects, headers, optimistic checks
```

### Module Pattern

Each feature module contains:

- **src/services/** - Business logic
- **src/queries/** - Prisma queries, TanStack Query definitions
- **src/hooks/** - Other React hooks
- **components/** - UI components
- **src/interfaces/** - TypeScript types
- **src/i18n/** - Visible text: one `<lang>.json` per language, same keys
