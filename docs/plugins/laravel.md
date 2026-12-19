# fuse-laravel

Expert Laravel 13 development with PHP 8.3 to 8.6 (Laravel 13 supported range).

Pin the patched minimums, not `^13.0`: `laravel/framework ^13.46` (Laravel 12: `^12.77`), `livewire/livewire ^4.4.12`, `laravel/reverb ^1.14`, `laravel/cashier ^16.12`, `laravel/fortify ^1.45`, `laravel/octane ^2.27`, `laravel/ai ^1.3`. Details and advisory links: `plugins/laravel-expert/skills/laravel-upgrade-v13/references/security-minimums.md`.

## Agents

| Agent | Description |
|-------|-------------|
| `laravel-expert` | Complete Laravel development |

## Skills

| Skill | Description |
|-------|-------------|
| `laravel-api` | RESTful APIs, Resources, Sanctum |
| `laravel-eloquent` | ORM, relationships, scopes |
| `laravel-blade` | Templates, components, slots |
| `laravel-livewire` | Livewire 4, Volt, Folio |
| `laravel-auth` | Sanctum, Passport, Socialite |
| `laravel-queues` | Jobs, workers, batches |
| `laravel-testing` | Pest/PHPUnit, mocking |
| `laravel-migrations` | Schema, indexes, seeders |
| `laravel-i18n` | Localization, JSON translations per module |
| `laravel-billing` | Cashier, Stripe, Paddle |
| `laravel-permission` | Spatie roles/permissions |
| `laravel-architecture` | Services, Actions, DDD |
| `solid-php` | SOLID principles for PHP |

## MCP Servers

- Context7 (documentation)
- Exa (web search)
- Sequential Thinking

## SOLID Rules

- Files respect `FUSE_SOLID_MAX_LINES` (the hook's ceiling)
- Interfaces in `FuseCore/[Module]/App/Contracts/` with modules, `app/Contracts/` in plain Laravel
- PHPDoc mandatory
