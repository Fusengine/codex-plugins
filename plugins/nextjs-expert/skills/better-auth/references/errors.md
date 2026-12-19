---
name: errors
description: Handle authentication error codes with recovery flows and user-friendly messages
when-to-use: error handling, debugging auth failures, user feedback, recovery flows, error messages
keywords: error codes, INVALID_EMAIL_OR_PASSWORD, twoFactorRedirect, rate limit, error handling, recovery
priority: medium
requires: basic-usage.md, client.md
related: rate-limiting.md, security.md
---

# Better Auth Error Codes

## When to Use

- Building user-friendly error messages
- Implementing error recovery flows
- Debugging authentication issues
- Handling 2FA and rate limit scenarios

## Authentication Errors

| Code | Message | Solution |
|------|---------|----------|
| `INVALID_EMAIL_OR_PASSWORD` | Invalid email or password | Check credentials |
| `USER_NOT_FOUND` | No user with this email | Register first |
| `EMAIL_NOT_VERIFIED` | Email not verified | Send verification email |
| `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` | Email already registered (sign-up, HTTP 422) | Sign in instead |
| `PASSWORD_TOO_SHORT` / `PASSWORD_TOO_LONG` | Password length out of range | Adjust the password |
| `SESSION_EXPIRED` | Session has expired | Sign in again |
| `SESSION_NOT_FRESH` | Recent sign-in required | Sign in again before the sensitive action |

## OAuth and Account Errors

| Code | Message | Solution |
|------|---------|----------|
| `PROVIDER_NOT_FOUND` | Provider not configured | Add provider config |
| `SOCIAL_ACCOUNT_ALREADY_LINKED` | This provider account is already linked to a user | Sign in with it, or unlink it from the other user |
| `FAILED_TO_UNLINK_LAST_ACCOUNT` | Cannot unlink the only account | Link another method first |
| `INVALID_ORIGIN` / `INVALID_CALLBACK_URL` | Origin or redirect not trusted | Add it to `trustedOrigins` |

## Plugin Errors

| Code | Message | Solution |
|------|---------|----------|
| `INVALID_CODE` | Invalid 2FA code | Check the code |
| `INVALID_BACKUP_CODE` | Invalid backup code | Use an unused backup code |
| `TWO_FACTOR_NOT_ENABLED` | 2FA is not enabled | Enable it first |
| `TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE` | Too many wrong codes | Request a new code |
| `PASSKEY_NOT_FOUND` | Passkey not found | Register a passkey |
| `YOU_HAVE_REACHED_THE_MAXIMUM_NUMBER_OF_ORGANIZATIONS` | Organization limit reached | Raise `organizationLimit` |

Each plugin exports its own error code map. Read `error.code` at runtime; `typeof authClient.$ERROR_CODES` gives the typed list of codes (use it for types only).

## Rate Limit Errors

Rate limiting answers with HTTP status `429` and no error code. Read `error.status`.

## Two-Factor Sign-In

A 2FA challenge is not an error. The sign-in response carries `twoFactorRedirect: true` (see `plugins/2fa.md`).

## Handling Errors

```typescript
const { data, error } = await authClient.signIn.email({ email, password })

if (error) {
  if (error.status === 429) {
    showError("Too many attempts")
  } else {
    switch (error.code) {
      case "INVALID_EMAIL_OR_PASSWORD": showError("Wrong email or password"); break
      case "EMAIL_NOT_VERIFIED": showError("Verify your email first"); break
      default: showError(error.message)
    }
  }
}
```
