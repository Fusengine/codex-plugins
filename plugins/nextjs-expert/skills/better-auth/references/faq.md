---
name: faq
description: Common questions and answers about Better Auth features, setup, and troubleshooting
when-to-use: quick answers, common questions, feature availability, troubleshooting, learning
keywords: FAQ, questions, answers, common issues, features, comparison, free, open source
priority: medium
related: comparison.md, installation.md, basic-usage.md
---

# Better Auth FAQ

## When to Use

- Quick answers to common questions
- Troubleshooting specific issues
- Understanding feature availability
- Evaluating Better Auth for your project

## Why Read the FAQ

| Question Type | Section |
|---------------|---------|
| Getting started | General |
| Login/signup issues | Authentication |
| Token expiration | Sessions |
| Vulnerabilities | Security |
| Extending functionality | Plugins |
| Switching from other libs | Migration |

## General

**Q: Is Better Auth free?**
A: Yes, MIT licensed, free for commercial use.

**Q: What databases are supported?**
A: PostgreSQL, MySQL, SQLite, MongoDB, MS SQL via Prisma, Drizzle, or direct adapters.

**Q: Can I use it without a framework?**
A: Yes, works with plain Node.js, Express, Fastify, etc.

## Authentication

**Q: How do I add custom user fields?**
```typescript
user: { additionalFields: { role: { type: "string", defaultValue: "user", input: false } } }
```

Fields that grant privileges (`role`, `plan`) need `input: false`; otherwise a client can send them in the sign-up body.

**Q: How do I protect routes?**
A: Check the session on the server in every protected page, Server Action and route handler with `auth.api.getSession`. `proxy.ts` (Next.js 16) is only an early redirect: a cookie check there proves nothing (see `middleware.md`).

**Q: Can users have multiple OAuth accounts?**
A: Yes, use `authClient.linkSocial({ provider: "github" })`.

## Sessions

**Q: How long do sessions last?**
A: Default 7 days, configurable via `session.expiresIn`.

**Q: How do I invalidate all sessions?**
```typescript
// The signed-in user's own sessions
await auth.api.revokeSessions({ headers: await headers() })

// Another user's sessions (admin plugin)
await auth.api.revokeUserSessions({ body: { userId: "user_123" }, headers: await headers() })
```

## Security

**Q: Is it production-ready?**
A: Yes, used by thousands of applications.

**Q: How are passwords stored?**
A: Hashed with scrypt by default; plug in Argon2 or bcrypt through `emailAndPassword.password.hash` and `verify`.

**Q: Is CSRF protection included?**
A: Yes, automatic for mutations.

## Plugins

**Q: Can I create custom plugins?**
A: Yes, see `guides/plugin-development.md`.

**Q: Do plugins affect performance?**
A: Minimal impact, lazy-load if needed.

## Migration

**Q: Can I migrate from Auth.js?**
A: Yes, see `guides/authjs-migration.md`.

**Q: Can I migrate from Clerk?**
A: Yes, see `guides/clerk-migration.md`.
