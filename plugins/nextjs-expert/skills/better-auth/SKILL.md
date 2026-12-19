---
name: better-auth
description: Use when implementing Next.js authentication with Better Auth — OAuth, 2FA, magic links, SSO, Stripe billing, or session management.
---

<objective>
Implements Better Auth, a TypeScript-first authentication library, in a Next.js 16 App Router project: server config, client (`createAuthClient`), session management, and the `app/api/auth/[...all]/route.ts` handler, plus `proxy.ts` for optimistic session redirects (replacing middleware; authorization is verified on the server).

Covers the full surface (Better Auth 1.7.x) — 36 built-in OAuth providers plus generic OAuth (Google, GitHub, Discord, Apple, Microsoft, and more), 20+ plugins (2FA, magic links, passkeys, organizations/multi-tenant, enterprise SSO/SAML, SCIM provisioning, Stripe/Polar billing, JWT/Bearer, API keys), and database adapters (Prisma, Drizzle, MongoDB, raw SQL). Also covers migration paths from Auth.js, Clerk, Auth0, Supabase, and WorkOS. While Better Auth itself is framework-agnostic, this skill's architecture guidance (proxy.ts, App Router API route) is Next.js-specific — for Prisma schema/query details see prisma-7.
</objective>

# Better Auth - Complete Authentication

TypeScript-first authentication library with 36 built-in OAuth providers and 20+ plugins.

## Agent Workflow (mandatory)

Before any implementation, spawn 2 agents in parallel, one `spawn_agent` call each with a `task_name`, plus one MCP tool call:

1. **explore-codebase** - Analyze existing auth setup and patterns
2. **research-expert** - Verify latest Better Auth docs via Context7/Exa
3. **mcp__context7__query-docs** - Check providers/plugins availability

After implementation, run **sniper** for validation.

## Versions

Pinned versions:

```yaml
better-auth: 1.7
```

---

## Overview

### When to Use

- Implementing authentication in TypeScript/JavaScript applications
- Need OAuth providers (Google, GitHub, Discord, Apple, Microsoft, etc.)
- Adding 2FA, magic links, passkeys, or phone authentication
- Enterprise SSO with SAML, SCIM provisioning, or organizations
- Integrating payments with Stripe or Polar subscriptions
- Web3 authentication with Sign-In with Ethereum (SIWE)
- Migrating from Auth.js, Clerk, Auth0, Supabase, or WorkOS

### Why Better Auth

| Feature | Benefit |
|---------|---------|
| Framework agnostic | Next.js, SvelteKit, Nuxt, Remix, Astro, Expo, NestJS |
| Plugin architecture | Add only the features you need (20+ plugins) |
| Full TypeScript | End-to-end type safety, inference included |
| Self-hosted | Your data stays on your infrastructure |
| Database flexible | Prisma, Drizzle, MongoDB, PostgreSQL, MySQL, SQLite |
| Enterprise ready | SSO, SCIM, organizations |

### Version Notes (current stable: 1.7.x)

This skill describes Better Auth **1.7.x**. Every import, method, option and endpoint in the references was type-checked against `better-auth` and its `@better-auth/*` packages at **1.7.31** (latest stable, released 2026-12-18; the examples compile unchanged against it).

| Since | Change |
|-------|--------|
| 1.5 | Standalone CLI `npx auth@latest` (`generate`, `migrate`, `secret`, `init`, `check`…) replaces `@better-auth/cli`; OAuth 2.1 Provider (`@better-auth/oauth-provider`) |
| 1.6 | `session.freshAge` computed from `createdAt`; `oidcProvider` deprecated |
| 1.7 | `oidcProvider` removed; generic OAuth providers use `signIn.social` (no `genericOAuthClient`); DB joins via `advanced.database.joins`; accounts stay keyed on `(providerId, accountId)` (1.7.0 to 1.7.2 added a required `issuer` column, removed in 1.7.3); `twoFactor.enable` returns a `method`-discriminated response; MCP → `@better-auth/mcp`; SCIM decoupled from organization and rebuilt on `connections`; `SecondaryStorage` needs `getAndDelete` and `increment` |

API key, passkey, SSO, SCIM and Stripe are separate packages (`@better-auth/api-key`, `/passkey`, `/sso`, `/scim`, `/stripe`), each with a `/client` entry point where it has a client plugin; they are not exported by `better-auth/plugins`.

After upgrading to 1.7, regenerate the schema (`npx auth@latest generate`) and follow the official 1.7 upgrade guide.

**Security: patched minimum.** Pin `better-auth` (and any `@better-auth/*` package) to **1.7.16 or later**; latest at time of writing is 1.7.31. 1.7.31 (https://github.com/better-auth/better-auth/releases/tag/v1.7.31) fixes the captcha plugin skipping its sign-up, sign-in and password-reset checks when the auth path comes from `baseURL` or `BETTER_AUTH_URL` (upgrade if you use `captcha`), and raises the default modulus of new `RS256` and `PS256` JWT keys from 2048 to 3072 bits. Advisories fixed on the 1.7 line: 1.7.3 (SSO provider cross-login), 1.7.7 (OAuth state used as magic link, OAuth Proxy sign-in as another user, critical/high), 1.7.16 (2026-11-03: unverified provider email treated as verified, email OTP attempt race, email-change links, revoked sessions valid with secondary storage or cookie cache, phone numbers claimed before verification, `@better-auth/expo` authorization proxy critical, `@better-auth/electron`, Stripe, passkey origin check, and more). Full list with patched versions: https://github.com/better-auth/better-auth/security/advisories. Upgrade note from 1.7.16: `/admin/update-user` changing a phone number now needs the `user:set-phone` permission, so add `set-phone` to custom admin access-control statements (https://github.com/better-auth/better-auth/releases/tag/v1.7.16). Check the advisories page for anything newer before pinning.

---

## Coverage

### OAuth Providers (36 built-in)

Google, GitHub, Discord, Apple, Microsoft, Slack, Spotify, Twitter/X, Facebook, LinkedIn, GitLab, Dropbox, Twitch, Reddit, TikTok, and 21 more documented in [providers/](references/providers/); anything else goes through generic OAuth.

### Plugins (20+)

| Plugin | Purpose |
|--------|---------|
| 2FA | TOTP authenticator, backup codes |
| Magic Link | Passwordless email login |
| Passkey | WebAuthn biometric authentication |
| Organization | Multi-tenant, roles, invitations |
| SSO | Enterprise SAML/OIDC single sign-on |
| SCIM | Directory sync, user provisioning |
| Stripe | Subscription billing integration |
| API Key | Machine-to-machine authentication |
| JWT/Bearer | Token-based API authentication |

### Database Adapters

Prisma, Drizzle, MongoDB, raw SQL (PostgreSQL, MySQL, SQLite), and community adapters.

---

## SOLID Architecture (Next.js 16)

Components organized in `modules/auth/` following separation of concerns:

- **Services**: `betterAuth` configuration and initialization
- **Hooks**: `createAuthClient` for client-side auth state
- **API Route**: `app/api/auth/[...all]/route.ts` handler
- **Proxy**: `proxy.ts` for optimistic session redirects (replaces middleware); authorization is checked again in Server Components, Server Actions and Route Handlers

---

## Reference Guide

| Need | Reference |
|------|-----------|
| Initial setup | [installation.md](references/installation.md), [server-config.md](references/server-config.md) |
| Client usage | [client.md](references/client.md), [session.md](references/session.md) |
| OAuth providers | [providers/overview.md](references/providers/overview.md), individual provider docs |
| Add plugins | [plugins/overview.md](references/plugins/overview.md), individual plugin docs |
| Database setup | [adapters/prisma.md](references/adapters/prisma.md), [adapters/drizzle.md](references/adapters/drizzle.md) |
| Enterprise SSO | [plugins/sso.md](references/plugins/sso.md), [guides/saml-okta.md](references/guides/saml-okta.md) |
| Payments | [plugins/stripe.md](references/plugins/stripe.md), [plugins/polar.md](references/plugins/polar.md) |
| Migration | [guides/clerk-migration.md](references/guides/clerk-migration.md), other migration guides |
| Complete examples | [examples/](references/examples/) for full implementations |

---

## Best Practices

1. **Plugins on demand** - Only add plugins you actually need
2. **Type-safe client** - Use generated types from server config
3. **Session cache** - Off by default; turning it on delays revocation by `maxAge` (a revoked session keeps working), see `references/session.md`
4. **Rate limiting** - Configure rate limits for auth endpoints
5. **Secure cookies** - Use secure, httpOnly, sameSite cookies
6. **Database indexes** - Add indexes on user lookup fields

---

## Concepts

Core concepts explained in [concepts/](references/concepts/):

- **Sessions** - Token management, refresh, revocation
- **Database** - Schema design, migrations, adapters
- **Plugins** - Extension system, composition
- **OAuth** - Provider configuration, callbacks
- **Security** - CSRF, rate limiting, password hashing
- **Cookies** - Session storage, cross-domain
