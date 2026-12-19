---
name: installation
description: Setup Vitest + React Testing Library + MSW for React 19
when-to-use: Setting up testing in a new React project
keywords: install, setup, vitest, msw, jsdom, configuration
priority: high
related: vitest-config.md, msw-setup.md, templates/basic-setup.md
---

# Installation & Setup

## Why This Stack

| Tool | Purpose |
|------|---------|
| Vitest | Test runner (10-20x faster than Jest) |
| @testing-library/react | User-centric component testing |
| @testing-library/user-event | Realistic user interactions |
| MSW | API mocking at network level |
| jsdom | Browser environment simulation |

---

## Package Versions (2026)

| Package | Version |
|---------|---------|
| `vitest` | 5.1.2+ (`vitest` and `@vitest/mocker` from 2.1.0 before 4.1.11, and 5.0 betas before rc.2, have a path-traversal flaw, GHSA-82fw-gwwq-j7x9; 5.1.x is patched) |
| `@testing-library/react` | 16.3.3+ (needs `@testing-library/dom` ^10 as peer) |
| `@testing-library/user-event` | 14.6.15+ |
| `@testing-library/jest-dom` | 8.x (peer `vitest >=5 <6`, Node >= 22) |
| `msw` | 2.15.x (pin `msw@^2.15` — templates target 2.x, the last 2.x release). Latest is 3.0.x, a breaking migration (ESM-only, Node >= 22.12, TypeScript >= 5.9): handlers import from `msw/http`, `onUnhandledRequest` → `onUnhandledFrame`, `worker.stop()` returns a Promise. Guide: https://mswjs.io/docs/migrations/2.x-to-3.x |

**Vitest 5** requires Vite ^6.4.0 \|\| ^7.0.0 \|\| ^8.0.0 and Node.js ^22.12.0 \|\| ^24.0.0 \|\| ≥26.0.0 (`vite` is now a peer dependency — Yarn users add it explicitly). `clearMocks` defaults to `true`, and `vi.mock` / `vi.hoisted` outside the module top level now throw.

---

## Project Structure

```
src/
├── components/__tests__/   # Component tests
├── hooks/__tests__/        # Hook tests
├── mocks/                  # MSW handlers
└── test/setup.ts           # Vitest setup
```

---

## Three Files Needed

1. `vitest.config.ts` - Test runner config
2. `src/test/setup.ts` - Environment setup
3. `src/mocks/server.ts` - MSW server (optional)

---

## npm Scripts

```json
{
  "test": "vitest",
  "test:ui": "vitest --ui",
  "test:coverage": "vitest run --coverage"
}
```

---

## Where to Find Code?

→ `templates/basic-setup.md` - Complete configuration files
→ `vitest-config.md` - Vitest options explained
→ `msw-setup.md` - MSW configuration
