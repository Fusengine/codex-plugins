---
name: oidc-provider
description: OpenID Connect provider functionality
when-to-use: oidc provider, enterprise integrations, identity provider role
keywords: OIDC, OpenID Connect, provider, identity provider
priority: low
requires: server-config.md
related: plugins/sso.md
---

# Better Auth OIDC Provider Plugin

> **`oidcProvider` was removed in Better Auth 1.7** (deprecated in 1.6). This page documents its
> replacement, the OAuth 2.1 / OpenID Connect provider package `@better-auth/oauth-provider`
> (introduced in 1.5). The MCP plugin moved to `@better-auth/mcp` on top of it.

## When to Use

- Building platforms with third-party integrations
- "Login with YourApp" functionality
- API marketplace authentication
- Developer ecosystem enablement

## Why Be an OIDC Provider

| Consumer only | Provider |
|---------------|----------|
| Use others' APIs | Others use yours |
| Limited ecosystem | Platform growth |
| No developer tools | Dev portal ready |
| Single product | Platform business |

## Overview
Transform your app into an OAuth 2.1 / OIDC provider for third-party integrations: authorization code flow with PKCE (required, `S256`), client credentials, refresh tokens, discovery, ID tokens and UserInfo.

## Installation

```bash
bun add @better-auth/oauth-provider
```

The provider signs tokens with the JWT plugin. Disable the JWT plugin's `/token` route and its `set-auth-jwt` header so browser session JWTs are not signed with the access-token key:

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { jwt } from "better-auth/plugins"
import { oauthProvider } from "@better-auth/oauth-provider"

export const auth = betterAuth({
  disabledPaths: ["/token"],
  plugins: [
    jwt({ disableSettingJwtHeader: true }),
    oauthProvider({
      loginPage: "/sign-in",
      consentPage: "/consent"
    })
  ]
})
```

```typescript
// Client of the app that renders the login and consent pages
import { createAuthClient } from "better-auth/react"
import { oauthProviderClient } from "@better-auth/oauth-provider/client"

export const authClient = createAuthClient({
  plugins: [oauthProviderClient()]
})
```

With secondary storage, also set `session.storeSessionInDatabase: true`. Run `npx auth@latest generate` for the new tables.

## Register OAuth Client

```typescript
// Inside an admin-only server route that receives `request`
const client = await auth.api.adminCreateOAuthClient({
  headers: request.headers,
  body: {
    client_name: "Third Party App",
    redirect_uris: ["https://thirdparty.com/callback"],
    scope: "openid profile email"
  }
})
// client.client_id and client.client_secret
```

Add `token_endpoint_auth_method: "none"` for a public client (single-page or native app): it gets no secret and relies on PKCE.

## Endpoints Exposed

| Endpoint | Description |
|----------|-------------|
| `{issuer}/.well-known/openid-configuration` | Discovery (see below) |
| `/.well-known/oauth-authorization-server{issuer-path}` | OAuth metadata (see below) |
| `/oauth2/authorize` | Authorization |
| `/oauth2/token` | Token exchange |
| `/oauth2/userinfo` | User info |
| `/oauth2/introspect` | Token introspection |
| `/oauth2/revoke` | Token revocation |
| `/oauth2/end-session` | RP-initiated logout |
| `/jwks` | JSON Web Key Set (from the JWT plugin) |

Endpoints under `/oauth2` live below the auth base path (`/api/auth/oauth2/...`). Without a custom issuer, the issuer is `https://yourapp.com/api/auth`, so the discovery documents are served under that issuer path. Expose them with route handlers:

```typescript
// app/.well-known/oauth-authorization-server/api/auth/route.ts
import { oauthProviderAuthServerMetadata } from "@better-auth/oauth-provider"
import { auth } from "@/modules/auth/src/services/auth"

export const GET = oauthProviderAuthServerMetadata(auth)
```

```typescript
// app/api/auth/.well-known/openid-configuration/route.ts
import { oauthProviderOpenIdConfigMetadata } from "@better-auth/oauth-provider"
import { auth } from "@/modules/auth/src/services/auth"

export const GET = oauthProviderOpenIdConfigMetadata(auth)
```

The OpenID configuration is served only when `scopes` includes `openid` (the default). For browser clients on another origin, pass `{ headers: { "Access-Control-Allow-Origin": "*" } }` as the second argument; never allow credentials.

## Third-Party Integration

```typescript
// Third-party app configuration
const config = {
  issuer: "https://yourapp.com/api/auth",
  clientId: "client_xxx",
  clientSecret: "secret_xxx",
  redirectUri: "https://thirdparty.com/callback",
  scopes: ["openid", "profile", "email"]
}
```

## Consent Screen

`consentPage` is the route of your own consent UI; the provider redirects there with the authorization request, and `oauthProviderClient` carries the request through sign-in and consent:

```typescript
oauthProvider({
  loginPage: "/sign-in",
  consentPage: "/oauth/consent"
})
```

## Configuration

```typescript
oauthProvider({
  loginPage: "/sign-in",
  consentPage: "/consent",
  scopes: ["openid", "profile", "email", "offline_access"],
  accessTokenExpiresIn: 3600,     // 1 hour (default)
  refreshTokenExpiresIn: 604800,  // 7 days (default 30 days)
  idTokenExpiresIn: 3600,         // 1 hour (default 10 hours)
  codeExpiresIn: 600              // Authorization code, 10 minutes (default)
})
```

PKCE is required by default and cannot be switched off with an option (an admin can exempt a confidential client). See the official docs for custom claims, resources (RFC 8707), dynamic client registration and DPoP: https://www.better-auth.com/docs/plugins/oauth-provider
