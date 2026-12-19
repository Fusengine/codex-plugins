---
name: error-handling
description: ActionError codes, client-side error handling, isActionError type guard
when-to-use: throwing and catching action errors
keywords: ActionError, error, codes, isActionError, UNAUTHORIZED, BAD_REQUEST
priority: high
---

# Action Error Handling

## When to Use

- Returning typed errors from server to client
- Distinguishing between validation and business logic errors
- Showing user-facing error messages

## ActionError Codes

| Code | HTTP | Use Case |
|------|------|----------|
| `BAD_REQUEST` | 400 | Invalid input |
| `UNAUTHORIZED` | 401 | Not authenticated |
| `FORBIDDEN` | 403 | Not permitted |
| `NOT_FOUND` | 404 | Resource missing |
| `CONFLICT` | 409 | Duplicate resource |
| `TOO_MANY_REQUESTS` | 429 | Rate limit |
| `INTERNAL_SERVER_ERROR` | 500 | Unexpected error |

## Throwing ActionError

```typescript
import { defineAction, ActionError } from 'astro:actions';

handler: async (input, ctx) => {
  // `locals.user` is set by middleware from a server-side session lookup.
  if (!ctx.locals.user) {
    throw new ActionError({
      code: 'UNAUTHORIZED',
      message: 'Please log in first.',
    });
  }

  const user = await db.users.findUnique({ where: { email: input.email } });

  if (!user) {
    throw new ActionError({
      code: 'NOT_FOUND',
      message: 'No account found with this email.',
    });
  }
}
```

## Client-Side Error Handling

```typescript
import { actions } from 'astro:actions';

/** Returns the message to show for a failed login, or null on success. */
async function loginMessage(email: string, password: string): Promise<string | null> {
  const result = await actions.auth.login({ email, password });
  if (!result.error) return null;

  // `error.code` carries the ActionError code; compare it directly.
  if (result.error.code === 'UNAUTHORIZED') return 'Invalid credentials';
  if (result.error.code === 'TOO_MANY_REQUESTS') return 'Too many attempts, try later';
  return 'Something went wrong';
}
```

`isActionError(error)` takes a single argument and only answers "is this an `ActionError`?" (useful in a `try`/`catch` or on an `unknown` value). It does not take a code: `isActionError(err, 'UNAUTHORIZED')` ignores the second argument, so the check passes for any `ActionError` whatever its code and the first branch always runs. Read `error.code` to tell the codes apart. Input-validation errors have their own type and are not matched by `isActionError`: test them with `isInputError(error)`.

```typescript
import { actions, isActionError } from 'astro:actions';

try {
  await actions.posts.remove.orThrow({ id: 'post-1' });
} catch (err) {
  if (isActionError(err) && err.code === 'NOT_FOUND') {
    // the post is already gone
  }
}
```
