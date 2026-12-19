---
name: typescript-7-1
description: What TypeScript 7.1 adds on top of 7.0 - the new compiler API, es2026 target, import attributes in ambient modules, source phase imports, content mappers - and what it changes for tools still on the 6.0 API
keywords: typescript 7.1, typescript/sync, compiler api, es2026, content mappers, runExternalCode, import attributes, source phase imports, typescript6, alias
---

# TypeScript 7.1 (latest stable: 7.1.2)

Load when a project moves from 7.0 to 7.1, when a tool needs the compiler API, or when
choosing between the new 7.1 features and the 6.0-compatible baseline.
No tsconfig option was removed or deprecated since 7.0: the 6.0 cleanup in
[deprecations-6.md](deprecations-6.md) is still the whole migration list.
Source: devblogs.microsoft.com/typescript/announcing-typescript-7-1/ (2026-12-17).

## Compiler API (new in 7.1)

7.0 shipped none. 7.1 ships a new API, different from the 6.x one, split into entry points:

| Entry point | Purpose |
|-------------|---------|
| `typescript/sync` | Synchronous client: compiler options, programs, type-checker |
| `typescript/async` | `Promise`-based equivalent |
| `typescript/fs` | Request-scoped full and layered virtual file systems |
| `typescript/ast` | Node types and enums (`SyntaxKind`, `ScriptTarget`) |
| `typescript/ast/is` | Node type guards |
| `typescript/ast/factory` | `create*` and immutable `update*` functions |
| `typescript/wasm` | Experimental: WebAssembly (`wasip1`) entry, needs `@typescript/typescript-wasip1-wasm` |

`API`, programs and snapshots live partly on the Go side: dispose them (`using`, or
`dispose()` / `close()`), or memory leaks.

```typescript
// fragment: needs TypeScript 7.1 (typescript/sync); compiled on 7.1.2
import { ScriptTarget } from "typescript/ast";
import { createFileSystemWithLib } from "typescript/fs";
import { API } from "typescript/sync";
import { resolve } from "node:path";

const fileName = resolve("src/virtual-example.ts");

using api = new API();
using snapshot = api.createSnapshot({
  fileSystem: createFileSystemWithLib([
    [fileName, 'export const answer: number = "forty-two";'],
  ]),
  createPrograms: [
    {
      rootFiles: [fileName],
      compilerOptions: { strict: true, noEmit: true, target: ScriptTarget.ES2022 },
    },
  ],
});

using program = snapshot.operation.createdPrograms[0];
console.log("errors:", program.getSemanticDiagnostics().length); // errors: 1
```

The API does not discover `tsconfig.json` by itself: pass file names and options
explicitly (or parse them with `api.parseCommandLine`).

## Tools that have not adopted the 7.1 API

typescript-eslint 8.x (stable 8.76.0, peer `typescript >=4.8.4 <6.1.0`) and `tsup --dts`
(through rollup-plugin-dts) still need the TypeScript 6 compiler API. Measured on 7.1.2:
`tsup --dts` stops with "rollup-plugin-dts requires the TypeScript compiler API. The
installed typescript@7.1.2 does not provide it". The alias layout is therefore still the
recipe; the reason is tool adoption, no longer a missing API:

```json
{
  "devDependencies": {
    "@typescript/native": "npm:typescript@^7.1.2",
    "typescript": "npm:@typescript/typescript6@^6.0.2"
  }
}
```

`typescript` resolves to 6.0 for the tools, `npx tsc` runs 7.1.2 (the 6.0 package adds a
`tsc6` binary). `@typescript/native` is an alias name, not a registry package: never
install it by that name. Drop the alias once the tool's peer range accepts 7.1.
typescript-eslint also has an experimental `projectService.EXPERIMENTAL_backend: "tsgo"`
that drives the native compiler, but it still needs TS 6 installed side by side and is
documented as experimental (typescript-eslint.io/packages/parser/): not a baseline.

One consequence, measured: the tsconfig is read by both compilers, so it must stay valid
for 6.0. `"target": "es2026"` fails typescript-eslint with TS6046 (6.0 knows up to
`es2025`), and tsup 9.0.0's esbuild rejects it too (`Invalid target "es2026"`). Behind the alias,
pin `"target": "es2025"` and keep 7.1-only keys (`contentMappers`) out of the shared file.

## Language and library

- **`es2026` target and lib**: stable in 7.1, and the new default `target` (`tsc --help
  --all` on 7.1.2). Adds `Map.prototype.getOrInsert()` / `getOrInsertComputed()`,
  `Uint8Array.prototype.toHex()` / `toBase64()` and the `fromHex` / `fromBase64` statics,
  `Error.isError()`, `Math.sumPrecise()`, `Iterator.concat()`, `Array.fromAsync()`.
  Pin `target` for reproducible emit, and to the runtime's real support.
- **`--lib esnext`** adds proposals: `Promise.allKeyed`, `Iterator.zip`,
  `Iterator.prototype.chunks`. Do not use them in shipped code.
- **Stricter distributive conditional types**: see the last section of
  [generics-and-inference.md](../../ts-language-patterns/references/generics-and-inference.md).
- **DOM `lib.d.ts`** updates can surface new errors (github.com/microsoft/TypeScript/issues/63702).

## Import attributes in ambient modules

An ambient module can now require an attribute, so a plain import of the same file is an
error and the type follows the attribute. These declarations are not in the built-in
libs: declare them in the application, not in a published package.

```typescript
// fragment: needs TypeScript 7.1 (ambient module with attributes); compiled on 7.1.2
// src/attributes.d.ts
declare module "*" with { type: "text" } {
  const content: string;
  export default content;
}
```

```typescript
// fragment: needs the declaration above and TypeScript 7.1
// src/read-me.ts
import readme from "../README.md" with { type: "text" };

export const length: number = readme.length;
// `import readme from "../README.md";` (no attribute) fails: TS2307
```

Imports matching an ambient declaration are not checked against the disk: a missing file
shows up at runtime or in the bundler.

## Source phase imports

`import source` gives the module before its imports load (for WebAssembly, a
`WebAssembly.Module`). Only default imports; needs `module` `esnext`, `nodenext` or
`preserve`, and an `esnext` lib or target. The type is the new `AbstractModuleSource`.

```typescript
// fragment: needs TypeScript 7.1 (import source); compiled on 7.1.2
// src/source.ts
import source Fast from "./fast.wasm";

export const fast: AbstractModuleSource = Fast;
export const dynamic: AbstractModuleSource = await import.source("./fast.wasm");
```

Add `declare module "*.wasm" { const content: AbstractModuleSource; export default content; }`
in a `.d.ts` so the specifier resolves.

## Content mappers

A content mapper lets `tsc` type-check non-TS files (Vue, Svelte, Astro, MDX, CSS
Modules). Registered in `tsconfig.json`, enabled by a flag:

```jsonc
{
  "contentMappers": [
    { "package": "css-modules-content-mapper", "extensions": [".module.css"] }
  ]
}
```

```bash
tsc --runExternalCode
```

A content mapper is an arbitrary executable that `tsc` runs during the build. Install only
mappers you trust, and keep `--runExternalCode` out of CI jobs that check untrusted pull
requests. Editors ask for workspace trust first.

## Other

- `--disableDynamicImportExtensionRewriting`: with `rewriteRelativeImportExtensions`,
  stops the emitted helper that rewrites extensions in non-literal `import()` / `require()`.
- 7.0 flags keep working: `--checkers`, `--builders`, `--singleThreaded`.
