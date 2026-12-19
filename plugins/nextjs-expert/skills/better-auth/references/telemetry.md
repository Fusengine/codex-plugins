---
name: telemetry
description: Understand and configure telemetry collection for privacy and compliance
when-to-use: privacy concerns, GDPR compliance, CI/CD environment, telemetry opt-in, audit
keywords: telemetry, privacy, GDPR, compliance, anonymous usage data, opt-in, debug
priority: low
related: security.md, concepts/security.md
---

# Better Auth Telemetry

## When to Use

- Understanding what data is collected
- Keeping telemetry off for compliance
- Privacy audits and GDPR compliance
- Auditing what would be sent

## Why Telemetry Matters

| Concern | Resolution |
|---------|------------|
| Privacy | Opt-in, anonymous, no PII or secrets |
| Compliance | Disabled by default |
| Auditing | Debug mode logs events to the console only |
| Transparency | Open source, auditable |

## Overview

Better Auth can send anonymous usage data to help the maintainers. It is optional and **disabled by default** (since v1.3.5).

## What's Collected (when enabled)

- Anonymous project identifier (non-reversible hash)
- Runtime (node, bun, deno) and version
- Environment (`development`, `production`, `test`, `ci`)
- Detected framework and database, with versions
- System info (platform, OS, CPU, memory) and package manager
- A redacted snapshot of your `betterAuth` options (toggles and counts, never values)

## What's not collected

- Emails, usernames, tokens, secrets
- Client IDs, client secrets, database URLs
- Your full configuration

## Enable Telemetry

```typescript
// Method 1: Environment variable
// BETTER_AUTH_TELEMETRY=1

// Method 2: Config option
export const auth = betterAuth({
  telemetry: {
    enabled: true
  }
})
```

Without either, nothing is sent.

## Audit What Would Be Sent

```typescript
export const auth = betterAuth({
  telemetry: {
    debug: true  // Events are logged to the console only
  }
})
```

`BETTER_AUTH_TELEMETRY_DEBUG=1` does the same from the environment.

## CLI

The `auth` CLI also reports anonymous `generate` and `migrate` outcomes when telemetry is enabled.
