---
name: sso
description: Single Sign-On for enterprise authentication
when-to-use: enterprise auth, multiple applications, sso setup
keywords: SSO, single sign-on, enterprise, saml, oidc
priority: medium
requires: server-config.md
related: plugins/oidc-provider.md, guides/saml-okta.md
---

# Better Auth SSO Plugin (Enterprise)

## When to Use

- Enterprise B2B sales requirements
- Customer IT security compliance
- Okta/Azure AD/Google Workspace integration
- Eliminating password management for employees

## Overview
OIDC and SAML 2.0 single sign-on. Identity providers are registered at runtime (by you or your customers), one provider per `providerId`, matched at sign-in by email domain, provider id or organization.

## Installation

The plugin is its own package, `@better-auth/sso`, with a `/client` entry point (`sso` is not exported by `better-auth/plugins`).

```bash
bun add @better-auth/sso
```

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { sso } from "@better-auth/sso"

const ssoAdmins = (process.env.SSO_ADMIN_EMAILS ?? "").split(",")

export const auth = betterAuth({
  // OIDC discovery only fetches origins listed here
  trustedOrigins: ["https://idp.customer.com"],
  plugins: [
    sso({
      // A provider cannot sign anyone in until its domain is proven with a DNS TXT record
      domainVerification: { enabled: true },
      // Only your own admins register providers; every other user gets 403.
      // Check emailVerified too: an unverified sign-up can claim any address.
      providersLimit: (user) => (user.emailVerified && ssoAdmins.includes(user.email) ? 10 : 0)
    })
  ]
})
```

Why both settings: by default any signed-in user can register up to 10 providers, with any `domain` they like. An ordinary account could then register `company.com` against its own fake identity provider, and the next time `ceo@company.com` signs in with SSO the plugin would send them to the attacker's login page. Domain verification makes a provider useless until its owner proves the domain over DNS; the limit decides who may register at all.

```typescript
// modules/auth/src/hooks/auth-client.ts
import { createAuthClient } from "better-auth/react"
import { ssoClient } from "@better-auth/sso/client"

export const authClient = createAuthClient({
  // Same domainVerification option as the server: it adds the verification endpoints to the client types
  plugins: [ssoClient({ domainVerification: { enabled: true } })]
})
```

Run `npx auth@latest generate` to add the `ssoProvider` table.

## Register an OIDC Provider

```typescript
// A signed-in admin registers a provider (authClient.sso.register calls POST /sso/register)
const { data, error } = await authClient.sso.register({
  providerId: "acme",
  issuer: "https://idp.customer.com",
  domain: "customer.com",
  oidcConfig: {
    clientId: "client_id",
    clientSecret: "client_secret"
  }
})
// data.redirectURI is the redirect URI to register at the IdP
```

On the server, call `auth.api.registerSSOProvider({ body, headers: await headers() })` with the same body.

With `domainVerification` on, the response carries a `domainVerificationToken` and sign-in through the provider returns `401` until the customer publishes it as a DNS TXT record and `verifyDomain` succeeds (see Configuration).

## Register a SAML Provider

```typescript
const { error } = await authClient.sso.register({
  providerId: "acme-saml",
  issuer: "https://yourapp.com",          // Your SP entity ID
  domain: "customer.com",
  samlConfig: {
    entryPoint: "https://idp.customer.com/saml/sso",  // Required, even with metadata XML
    idpMetadata: { metadata: idpMetadataXml }          // The IdP metadata XML carries the entity id and certificate
  }
})
```

Without the metadata XML, describe the IdP by hand: `idpMetadata.entityID` is then required, and the signing certificate comes from `cert` or `idpMetadata.cert`:

```typescript
samlConfig: {
  entryPoint: "https://idp.customer.com/saml/sso",
  idpMetadata: { entityID: "https://idp.customer.com/entity" },
  cert: "-----BEGIN CERTIFICATE-----..."
}
```

Registration needs a signing-certificate source (`cert`, `idpMetadata.cert` or `idpMetadata.metadata`), otherwise it fails (`CERT_SOURCE_MISSING`, or a validation error when the entity id is also missing). Provider ids must not collide with social providers or `defaultSSO` entries.

## Configuration

```typescript
import { sso } from "@better-auth/sso"

const ssoAdmins = (process.env.SSO_ADMIN_EMAILS ?? "").split(",")

sso({
  domainVerification: { enabled: true },  // Prove domain ownership with a DNS TXT record
  providersLimit: (user) => (user.emailVerified && ssoAdmins.includes(user.email) ? 10 : 0),
  organizationProvisioning: {             // Needs the organization plugin
    defaultRole: "member"
  },
  trustEmailVerified: false               // Deprecated: it lets anyone who can register a provider claim any email
})
```

To let each customer register its own provider, keep `domainVerification` on and give those users a limit above 0. The provider then signs nobody in until its domain answers with the DNS record (`POST /sso/request-domain-verification` returns the token, `POST /sso/verify-domain` checks it). Owners and admins of the linked organization can still change a provider's `domain`; block that with `guardProviderMutation` if your customers must not.

## Client Usage

```typescript
// Initiate SSO sign-in
await authClient.signIn.sso({
  email: "user@customer.com",   // Provider found by the email domain
  // or: providerId: "acme", domain: "customer.com", organizationSlug: "acme-corp"
  callbackURL: "/dashboard"
})
```

## Endpoints

| Endpoint | Purpose |
|----------|---------|
| `POST /sso/register` | Register a provider (limited by `providersLimit`) |
| `POST /sso/request-domain-verification` | Get the DNS TXT token of a provider's domain |
| `POST /sso/verify-domain` | Check the DNS record and mark the provider verified |
| `POST /sign-in/sso` | Start sign-in |
| `GET /sso/callback/:providerId` | OIDC redirect URI |
| `POST /sso/saml2/sp/acs/:providerId` | SAML assertion consumer service (ACS URL) |
| `GET /sso/saml2/sp/metadata?providerId=...` | SP metadata for the IdP |

All paths are relative to the auth base path (`/api/auth`). Give the IdP the SP metadata URL, for example `https://yourapp.com/api/auth/sso/saml2/sp/metadata?providerId=acme-saml`.
