---
name: privacy
description: Handling identifiers in user data - keyed-hash pseudonymisation (HMAC-SHA256 in Bun and Python), keys kept out of code, small-cell suppression in reports, local processing only, and why a pseudonym is not anonymous
when-to-use: Any dataset holding people, accounts, emails, IP addresses or devices - before profiling, before a report, before anything leaves the machine
keywords: privacy, pseudonymisation, HMAC, keyed hash, GDPR, aggregation threshold, IP address, small cells
related: dataset-provenance.md, joins.md
---

# Privacy

Verified: 2026-12-17 | Sources: GDPR Art. 4(5) https://gdpr-info.eu/art-4-gdpr/ and Recital 26 https://gdpr-info.eu/recitals/no-26/; Bun HMAC https://bun.com/docs/runtime/hashing; Python https://docs.python.org/3.9/library/hmac.html; RFC 5737 https://www.rfc-editor.org/rfc/rfc5737; pseudonym equality between runtimes measured by the two templates (2026-12-17). This page is engineering practice, not legal advice.

## Rules

1. **Local by default.** User data are processed on the user's machine; no upload to an external service, no paste into a web tool, no copy in a report or a commit. Results leave as aggregates.
2. **Pseudonymise identifiers early**, right after loading: user ids, emails, IP addresses, device ids become keyed hashes before profiling, so later files and logs never contain them.
3. **Keyed hash, never a plain hash.** `sha256(email)` is reversible by hashing a list of candidate emails; IPv4 has only 2^32 values. HMAC with a secret key is not reversible without the key.
4. **The key lives outside the code and the repository**: an environment variable (`PSEUDONYM_KEY` in the templates), a secret manager, or a file excluded from version control. The templates fall back to a visible demo key only so that they run; a real run sets the variable.
5. **Pseudonymous is not anonymous.** GDPR Art. 4(5) defines pseudonymisation as data that can no longer be attributed to a person without additional information kept separately; Recital 26 says such data should still be considered information on an identifiable person. Whoever holds the key can re-identify; treat pseudonymised data as personal data.
6. **Suppress small cells** in reports: a count of 1 or 2 in a breakdown (one customer in a country, one login from a city) singles a person out. Pick a minimum cell size for the report, state it, and group smaller cells into "other".
7. **Synthetic data in every example**: fictional ids, documentation IP ranges (RFC 5737: `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`), invented names.

## The keyed hash in both runtimes

```ts
// pseudonym.ts - run: PSEUDONYM_KEY=... bun run pseudonym.ts
const key = process.env.PSEUDONYM_KEY ?? "demo-key-not-secret";
export const pseudonym = (id: string): string => new Bun.CryptoHasher("sha256", key).update(id).digest("hex").slice(0, 12);
console.log(pseudonym("C999")); // 0cb20c419e54 with the demo key
```

```python
import hashlib
import hmac
import os

KEY = os.environ.get("PSEUDONYM_KEY", "demo-key-not-secret").encode()


def pseudonym(identifier):
    """First 12 hex characters of HMAC-SHA256(key, identifier)."""
    return hmac.new(KEY, identifier.encode(), hashlib.sha256).hexdigest()[:12]


print(pseudonym("C999"))  # 0cb20c419e54 with the demo key
```

Both print `0cb20c419e54` (bun 1.4.5 and python3 3.9.6, 2026-12-17): the same pseudonym from both routes, so joins across runtimes keep working.

**Truncation and collisions.** 12 hex characters are 48 bits; by the birthday bound, collisions become likely around 2^24 (about 16.8 million) distinct ids. Count distinct pseudonyms against distinct raw ids at load time; keep the full 64 characters when the dataset is large or when a collision would merge two people (collision maths: `science-security-math`).

## Normalise before hashing

The same person must give the same pseudonym: lower-case emails, trim whitespace, write IPv6 in one canonical form, and state the rule. Hash after normalising, never before.

## Rotating or destroying the key

A new key breaks every join with earlier pseudonyms: rotate only with a planned re-pseudonymisation. Destroying the key does not make the data anonymous if other fields (precise time and location, rare attributes) still single people out (Recital 26: "singling out").
