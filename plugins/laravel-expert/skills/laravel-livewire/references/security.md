---
name: security
description: Livewire security best practices
when-to-use: Authorization, rate limiting, protecting data
keywords: authorize, locked, sensitive, rate limit, CSRF
---

# Security

## Patched Minimum

Run `livewire/livewire` **`^4.4.12`** (Livewire 3: `^3.8.14`). Earlier 4.4.x releases have an `#[Authorize]` bypass via reordered parameter keys (fixed 4.4.8, [GHSA-mhf7-xp6r-6qrc](https://github.com/livewire/livewire/security/advisories/GHSA-mhf7-xp6r-6qrc)) and a persistent-middleware bypass by changing the `Host` (fixed 4.4.9, [GHSA-vw9g-2c4c-g767](https://github.com/livewire/livewire/security/advisories/GHSA-vw9g-2c4c-g767)); 4.4.11 and 4.4.12 ship more security fixes ([releases](https://github.com/livewire/livewire/releases)). Do not rely on `#[Authorize]` or persistent middleware alone on older versions: also call `$this->authorize()` inside destructive actions.

## Decision Tree

```
Security concern?
├── Protect property → #[Locked]
├── Keep out of snapshot → protected/private property
├── Check permission → $this->authorize()
├── Limit requests → RateLimiter facade
├── Protect method → Use protected/private
└── CSRF → Automatic in forms
```

## #[Locked] Attribute

| Purpose | Effect |
|---------|--------|
| Prevent client modification | Throws exception |
| Use for | IDs, flags, sensitive data |
| Cannot be changed | Via wire:model or JS |

## Secrets and the snapshot

Livewire has no `#[Sensitive]` attribute. Only public properties are sent to the browser in the snapshot.

| Data | Where to keep it |
|------|------------------|
| API keys, tokens | Never in a component property: read from `config()` inside the method |
| Server-only state | `protected` or `private` property (not serialized, lost between requests) |
| Values the client must not change | `public` + `#[Locked]` (still visible in the snapshot) |

## Authorization

| Method | Usage |
|--------|-------|
| `$this->authorize('action', $model)` | Policy check |
| Throws exception | If unauthorized |
| `Gate::allows()` | Manual check |
| `auth()->user()->can()` | User check |

## Protected Methods

| Visibility | Callable from Client |
|------------|---------------------|
| `public` | ✅ Yes |
| `protected` | ❌ No |
| `private` | ❌ No |

## Rate Limiting

Livewire has no built-in `rateLimit()` method. Use Laravel's `RateLimiter` facade inside the action (see the template), or the third-party package `danharrin/livewire-rate-limiting`, which adds a `WithRateLimiting` trait.

| Method | Purpose |
|--------|---------|
| `RateLimiter::tooManyAttempts($key, maxAttempts: 10)` | Check the limit |
| `RateLimiter::hit($key, decaySeconds: 60)` | Count an attempt |
| `RateLimiter::availableIn($key)` | Seconds until retry |
| Key such as `'update-post:'.Auth::id()` | Per user |

## CSRF Protection

| Feature | Status |
|---------|--------|
| Forms | Automatic |
| AJAX requests | Automatic |
| Token refresh | Automatic |
| No @csrf needed | In wire:submit |

## XSS Protection

| Syntax | Behavior |
|--------|----------|
| `{{ $var }}` | Escaped (safe) |
| `{!! $var !!}` | Raw HTML (careful) |

## Route Middleware

| Pattern | Usage |
|---------|-------|
| `->middleware('auth')` | Require auth |
| `->middleware('can:action,model')` | Policy |
| `->middleware('verified')` | Email verified |

## Best Practices

| DO | DON'T |
|----|-------|
| #[Locked] for IDs | Expose sensitive IDs |
| authorize() in actions | Skip authorization |
| protected for internal | Public everything |
| Rate limit auth actions | Allow unlimited |

→ **See template**: [SecureComponent.php.md](templates/SecureComponent.php.md)
