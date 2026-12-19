---
name: bun-typescript
description: Running a compute script on Bun with exact-version npm dependencies, a committed lockfile, bigint, and the pitfalls (no type check at run time, bigint and JSON)
when-to-use: Tier 1 computation (the default) of any figure, reference implementation or property test
keywords: bun run, bun add --exact, bun.lock, bun ci, frozen-lockfile, bigint, Bun.version, @types/bun
priority: high
related: runtime-detection.md, exact-arithmetic.md, provenance-format.md
---

# Bun + TypeScript compute scripts

**Load when:** tier 1 of `runtime-detection.md` is chosen, which is the default.

Verified: 2026-12-17 | Sources: https://bun.com/docs/pm/cli/add (`--exact`), https://bun.com/docs/pm/cli/install (`bun.lock`, `--frozen-lockfile`, `bun ci`), https://bun.com/docs/runtime/typescript (`@types/bun`, `Bun.version`), https://bun.com/docs/test (`bun test`).

---

## Layout and commands

A computation lives in its own scratch folder with its own `package.json`; nothing is added to the repository's dependencies.

```bash
mkdir -p scratch/compute && cd scratch/compute
printf '{ "name": "compute", "private": true, "type": "module" }\n' > package.json
bun add --exact decimal.js@10.6.0     # exact version in package.json, bun.lock written
bun run compute.ts                    # execute the script
bun ci                                # later runs: exact versions from bun.lock, fails on drift
```

| Command | Role |
|---------|------|
| `bun add --exact <pkg>@<version>` | writes the exact version, not a range |
| `bun run file.ts` | runs TypeScript directly, no build step |
| `bun ci` (= `bun install --frozen-lockfile`) | reproducible install; needs `bun.lock` committed with the script |
| `bun test` | runs `*.test.ts` files with `bun:test` (see `science-differential-testing`) |
| `bun --version` / `Bun.version` | the runtime version for the provenance line |

Check every library on its registry before writing its version into a script: `bun info <package>@<version> version` prints the version, and exits 1 for a package that does not exist.

## Pitfalls observed on Bun 1.4.5

- **No type check at run time.** A script with `const z: number = "text"` runs and prints a string; types are erased. Where types matter, install `@types/bun` (`bun add -d @types/bun`, per the Bun TypeScript page) and run the TypeScript compiler separately in the scratch folder.
- **`bigint` is not JSON.** `JSON.stringify({ a: 10n })` throws `TypeError: JSON.stringify cannot serialize BigInt`. Convert to a decimal string at the boundary.
- **`bigint` does not mix with `number`.** `10n + 1` throws; convert explicitly with `BigInt(x)` (an integer-valued `number` only) or `Number(x)` (loses exactness above 2^53).
- **Number formatting is the engine's.** `String(0.1 + 0.2)` gives `0.30000000000000004`; to exchange a float with another runtime send the string and parse it there (see `science-differential-testing`, `cross-language-harness.md`).
- **Globals.** `Bun.version`, `Bun.spawn`, `Bun.TOML` exist only on Bun; a script meant to also run on Node should avoid them (this skill targets Bun).

## Template

A complete script with cross-checks and provenance output: `templates/compute-script-ts.md`.
