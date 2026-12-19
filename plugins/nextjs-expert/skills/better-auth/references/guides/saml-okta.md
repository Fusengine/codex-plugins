---
name: saml-okta
description: SAML and Okta integration guide for enterprise SSO
when-to-use: okta integration, saml authentication, enterprise sso
keywords: SAML, Okta, enterprise, SSO, SAML configuration
priority: low
requires: server-config.md
related: plugins/sso.md
---

# Better Auth SAML/Okta SSO Guide

## When to Use

- Enterprise customer requirements
- Okta/Azure AD integration
- SAML 2.0 compliance
- Corporate SSO deployment

An identity provider (IdP) removes access at its side; add SCIM to remove the user here too. An open session lasts until it expires or you revoke it.

## Prerequisites

```typescript
import { betterAuth } from "better-auth"
import { organization } from "better-auth/plugins"
import { sso } from "@better-auth/sso"  // bun add @better-auth/sso

const ssoAdmins = (process.env.SSO_ADMIN_EMAILS ?? "").split(",")

export const auth = betterAuth({
  plugins: [
    organization({ requireEmailVerificationOnInvitation: true }),
    sso({
      // Required: a provider signs nobody in until its domain is proven with a DNS TXT record
      domainVerification: { enabled: true },
      // Required: only your admins register providers; every other user gets 403
      providersLimit: (user) => (user.emailVerified && ssoAdmins.includes(user.email) ? 10 : 0)
    })
  ]
})
```

Without these two settings any signed-in user can register `company.com` against a fake identity provider, and the next `ceo@company.com` sign-in is sent to the attacker's login page. See `plugins/sso.md`.

The `{providerId}` below is the id you give the provider when you register it (step 3), for example `okta-acme`.

## Okta Setup

### 1. Create SAML Application in Okta

1. Applications > Create App Integration
2. Select SAML 2.0
3. Configure:
   - Single sign-on URL: `https://yourapp.com/api/auth/sso/saml2/sp/acs/{providerId}`
   - Audience URI (SP Entity ID): the `issuer` you register, for example `https://yourapp.com`
   - Name ID format: `EmailAddress`

### 2. Get Okta Metadata

Download from: `https://yourcompany.okta.com/app/xxx/sso/saml/metadata`

### 3. Register the SAML Provider

```typescript
// The session of an admin listed in SSO_ADMIN_EMAILS (see Prerequisites) is required: pass the request headers.
// The response holds a domainVerificationToken: publish it in DNS before sign-in works (Domain Mapping below).
await auth.api.registerSSOProvider({
  headers: await headers(),
  body: {
    providerId: "okta-acme",
    issuer: "https://yourapp.com",          // Your SP entity ID
    domain: "company.com",
    organizationId: "org_123",              // Members join this organization
    samlConfig: {
      entryPoint: "https://yourcompany.okta.com/app/xxx/sso/saml",
      idpMetadata: { metadata: oktaMetadataXml }  // Downloaded in step 2; carries the certificate
    }
  }
})
```

## Azure AD Setup

1. Enterprise Applications > New Application > SAML
2. Basic SAML Configuration:
   - Identifier: `https://yourapp.com`
   - Reply URL: `https://yourapp.com/api/auth/sso/saml2/sp/acs/{providerId}`

## Sign In Flow

```typescript
// User initiates SSO
await authClient.signIn.sso({
  organizationSlug: "acme-corp",
  // or email: "user@company.com" for domain-based lookup
  // or providerId: "okta-acme"
  callbackURL: "/dashboard"
})
```

## SP Metadata

Give the IdP your SP metadata (public GET endpoint, served as `application/xml`):
```
GET /api/auth/sso/saml2/sp/metadata?providerId=okta-acme
```

## Domain Mapping

The provider's `domain` (set at registration) is what `signIn.sso({ email })` matches:

```typescript
// Auto-detect the provider by email domain
await authClient.signIn.sso({ email: "user@company.com", callbackURL: "/dashboard" })
```

With `domainVerification` on (see Prerequisites), sign-in through the provider returns `401` ("Provider domain has not been verified") until the customer proves the domain:

1. Take `domainVerificationToken` from the registration response (or call `authClient.sso.requestDomainVerification({ providerId: "okta-acme" })`).
2. Publish a `TXT` record at `_better-auth-token-okta-acme.company.com` whose value is that token.
3. Call `authClient.sso.verifyDomain({ providerId: "okta-acme" })` once the record has propagated; it answers `204` and the provider can sign users in.
