---
name: php-86-features
description: PHP 8.6 language additions — Partial Function Application, clamp(), \Time\Duration, SortDirection, readonly defaults, Io\Poll — plus deprecations and incompatibilities
when-to-use: Load when composer.json require.php is >=8.6 (or an 8.6 CI job exists) and you need the new syntax, or when upgrading a project to 8.6
keywords: php 8.6, partial function application, clamp, Duration, SortDirection, readonly default, Poll, deprecations, migration
priority: high
related: php-85-features.md
---

# PHP 8.6 Features

## Overview

PHP 8.6.0 is GA (released 2026-11-19). Sources: https://www.php.net/releases/8.6/en.php,
https://www.php.net/manual/en/migration86.new-features.php,
https://www.php.net/manual/en/migration86.deprecated.php,
https://www.php.net/manual/en/migration86.incompatible.php.

Emit 8.6-only syntax **only** when `require.php` is `>=8.6` (and CI runs 8.6). On a
project that still supports 8.5 or 8.4, keep the older form. Snippets below were run on PHP 8.6.0.

---

## Key Additions

| Feature | What it does |
|---------|--------------|
| **Partial Function Application (PFA)** | `f(1, ?)` / `f(1, ...)` returns a `Closure` taking the missing arguments |
| **`clamp()`** | `clamp($value, $min, $max)` — nearest bound for any comparable value |
| **`\Time\Duration`** | Immutable elapsed-time value (nanosecond precision, no calendar units), comparable with `<`, `>`, `min()`, `max()` |
| **`SortDirection` enum** | `SortDirection::Ascending` / `::Descending` — one shared type for sort order in library APIs |
| **Readonly property defaults** | `public readonly int $timeout = 30;` (also in `readonly` classes); the constructor cannot reassign it |
| **`Io\Poll` API** | epoll / kqueue / event-ports / WSAPoll multiplexing for event-loop libraries (ReactPHP, AMPHP) |
| **Stream errors API** | `StreamException`, `StreamError`, `StreamErrorMode::Exception` — structured stream failures instead of warnings |
| **`#[\Override]` on constants** | Applies to class constants and enum cases |
| **Enum `__debugInfo()`** | Allowed on enums (was a fatal error) |
| **Param doc comments** | `/** … */` on parameters, read via `ReflectionParameter::getDocComment()` |
| **`ReflectionProperty::isReadable()` / `isWritable()`** | Scope-aware check that accounts for visibility, hooks, readonly, init state |
| **Mutating objects in constants** | `CONFIG->debug = true;` on an object stored in a constant |

---

## Partial Function Application

```php
use Time\Duration;

function add(int $a, int $b, int $c = 0): int { return $a + $b + $c; }

$addOne   = add(1, ?);        // "?" replaces exactly one argument
$addToOne = add(1, ...);      // "..." replaces all remaining arguments
$wait     = backoff(Duration::fromSeconds(1), Duration::fromMilliseconds(100), attempt: ?);

$upper = array_map(strtoupper(?), ['a', 'b']);   // works with internal functions
```

The result is a `Closure`; the function runs only when the rest is supplied. It composes with
the 8.5 pipe operator: `$s |> trim(...) |> strtolower(?)`. Prefer it over `fn ($x) => f($x, 'k')`
wrappers.

## clamp(), Duration, SortDirection

```php
use Time\Duration;

clamp(110, 0, 100);                                  // 100
clamp(Duration::fromSeconds(30), min: Duration::fromMinutes(1), max: Duration::fromMinutes(10));

$timeout = Duration::fromSeconds(2)->add(Duration::fromMilliseconds(500));
printf('%d.%09d', $timeout->seconds, $timeout->nanoseconds);   // 2.500000000
time_nanosleep($timeout->seconds, $timeout->nanoseconds);

public function orderBy(string $col, SortDirection $dir = SortDirection::Ascending): static {}
```

`Duration` has factories (`fromSeconds()`, `fromMilliseconds()`, `fromMinutes()`,
`fromIso8601DurationString()`), arithmetic (`add()`, `sub()`, `multiplyBy()`, `divideBy()`),
`negate()`, `absolute()` and `compare()`; it throws `\Time\TimeException` past roughly 292 years or on
an invalid ISO 8601 string. Use it instead of raw integer microseconds for timeouts and backoff.
Use `SortDirection` instead of `SORT_ASC` ints or `'asc'` strings in new public APIs.

## Readonly property defaults

```php
final readonly class SlugRule implements Rule      // interface Rule { public string $parser { get; } }
{
    public string $parser = SlugParser::class;     // no constructor assignment needed
}
```

---

## Deprecated in 8.6 (fix now; each emits `E_DEPRECATED`, the `mb_ereg` family is removed in 9.0)

| Deprecated | Use instead |
|------------|-------------|
| `return` inside `finally` | Move the `return` out; it silently discards exceptions |
| Returning a value from, or making a generator of, `__construct()` / `__destruct()` | Bare `return;` only |
| Nullable return type on `__debugInfo()` | `: array` |
| `let`, `is` as class/function/constant name or alias; `_` as constant name; `namespace` as class-constant name; function named `readonly` | Rename (reserved for future syntax) |
| 3rd argument of `define()` | Omit it |
| `is_a()` / `is_subclass_of()` with a string and `allow_string: false` | `allow_string: true`, after `class_exists($c, false)` |
| `is_double()`, `is_long()`, `is_integer()`, `doubleval()` | `is_float()`, `is_int()`, `floatval()` |
| `spl_object_hash()`, `spl_classes()` | `spl_object_id()`, `ReflectionExtension::getClassNames()` |
| Objects passed to `array_walk()`, `array_walk_recursive()`, `http_build_query()` | `get_object_vars()` first |
| `strcoll()`, `SORT_LOCALE_STRING`, `metaphone()` | `Collator` (intl) / a userland library |
| `mb_ereg*()` / `mb_split()` family (removed in 9.0) | PCRE with the `u` modifier |
| More than 16 filters in one `php://filter` URL | `stream_filter_append()` or set `filter.max_filter_count` |

## Backward-incompatible changes to check on upgrade

- `trim()`, `ltrim()`, `rtrim()` now strip form feed (`\f`) by default.
- `??` / `empty()` on a magic property no longer call `__get()` after `__isset()` materialized the value.
- `unpack('s<value', …)`: `<` / `>` after a format code is now an endianness modifier (key `value`, not `<value`).
- `array_intersect()` converts values to strings while scanning — `__toString()` call order/count can change.
- `preg_grep()` returns `false` (not a partial array) on a PCRE execution error.
- `base_convert()`, `bindec()`, `hexdec()`, `octdec()` raise a notice on imprecise conversion.
- By-reference `foreach` may visit previously skipped elements after array compaction.
- **Session defaults changed**: `session.use_strict_mode=1`, `session.cookie_httponly=1`,
  `session.cookie_samesite="Lax"`. Custom session handlers must implement `validateId()` and
  `create_sid()` (or set strict mode to `0`); JS reading the session cookie or cross-site POSTs relying on it
  need explicit `0` / `"None"` (+ `session.cookie_secure=1`).

Run the suite on 8.6 with `error_reporting(E_ALL)` and fix every new `E_DEPRECATED` before raising `require.php`.

---

## Common Mistakes

| Mistake | Fix |
|---------|-----|
| 8.6 syntax (`?` placeholder, `clamp()`, `\Time\Duration`) on a project declaring `>=8.5` | Keep `fn` / `min(max())` forms until `require.php` is `>=8.6` |
| `max($lo, min($v, $hi))` on an 8.6-only project | `clamp($v, $lo, $hi)` |
| Passing sort order as `SORT_ASC` / strings in a new API | `SortDirection` |
| Assigning a fixed `readonly` value in the constructor on 8.6 | Declare the default on the property |

---

## Related References

- [php-85-features.md](php-85-features.md) - Pipe operator, `clone()`, `#[\NoDiscard]`
