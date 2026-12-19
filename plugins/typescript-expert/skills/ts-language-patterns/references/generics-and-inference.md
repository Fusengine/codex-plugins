---
name: generics-and-inference
description: const type parameters, satisfies, TS 6.0 inference improvements, TS 7.0 template-literal inference, and TS 7.1 stricter distributive conditional types
keywords: const type parameter, satisfies, inference, contextual sensitivity, generics
---

# Generics, `satisfies` & Inference

Load when writing generic APIs, using `satisfies`, or diagnosing why a type inferred
wider than expected. Source: typescriptlang.org handbook + TS 6.0 / 7.x release notes.

## `const` type parameters

Prefix a type parameter with `const` so arguments are inferred with the narrowest
literal type — as if the caller wrote `as const` — without the caller doing anything.

```typescript
declare function route<const T>(config: T): T;

const r = route({ path: "/users", method: "GET" });
// r: { path: "/users"; method: "GET" }  (literals preserved)
// Without `const`: { path: string; method: string }
```

Constraint still applies: `<const T extends readonly string[]>`. Note `const` only affects
inference at the call site; it does not make the resulting type deeply `readonly`.

## `satisfies`

Check a value conforms to a type **without** widening it to that type. You keep the
precise inferred type for downstream use.

```typescript
type Palette = Record<string, [number, number, number] | string>;

const theme = {
  primary: [255, 0, 0],
  accent: "#00ff00",
} satisfies Palette;

theme.primary; // [number, number, number] — tuple preserved, not the union
theme.accent.toUpperCase(); // ok: known to be string
```

Use `satisfies` when a plain annotation (`const theme: Palette = …`) would erase the
member-level specificity you still need.

`as const` + `satisfies` compose: `{ … } as const satisfies Palette` locks literals
*and* validates shape.

## TS 6.0: less context-sensitivity on `this`-less functions

Before 6.0, method-syntax callbacks without explicit parameter types were treated as
*contextually sensitive*, so inference could fail depending on property order:

```typescript
declare function callIt<T>(obj: {
  produce: (x: number) => T;
  consume: (y: T) => void;
}): void;

// TS 6.0: infers T from `produce` regardless of order — both compile.
callIt({
  consume(y) { return y.toFixed(); }, // y: number (was `unknown` pre-6.0)
  produce(x: number) { return x * 2; },
});
```

In 6.0, a method with no `this` reference is no longer contextually sensitive, so
generic inference no longer depends on declaration order. Practical upshot: fewer
spurious `'y' is of type 'unknown'` errors — you can delete workaround annotations.

## TS 7.0: template-literal inference uses Unicode code points

TS 7.0 keeps 6.0's type-checking behavior, with one notable language change: inferring from
template literal types now takes a whole code point instead of half a UTF-16 surrogate pair.

```typescript
type HeadTail<S> = S extends `${infer Head}${infer Tail}` ? [Head, Tail] : never;

type Result = HeadTail<"😀abc">;
// 7.0: ["😀", "abc"]
// 6.0 and earlier: ["\ud83d", "\ude00abc"]
```

This matches `for...of` / `[...str]` iteration. It breaks type-level utilities that
deliberately counted UTF-16 code units (e.g. some string `Length` types) — re-check them.

Also from 7.0: types and symbols are ordered deterministically (the 6.0
`--stableTypeOrdering` behavior, now always on), so union order in `.d.ts` output and hovers
may differ from 6.0. If an inference error appears or disappears, add an explicit type
argument or annotation.

## TS 7.1: distributive type parameters are checked more strictly

A conditional type over a bare type parameter (`A extends ... ? X : Y`) distributes over
unions. Inside each branch, 7.1 treats `A` as a new subtype of the original parameter, so
it no longer satisfies a constraint written against another parameter that was not
distributed. Code that relied on the old gap now fails:

```typescript
type Show<A extends number, B extends A> = `${B} extends ${A}`;

type Broken<A extends number, B extends A> = A extends B ? never : Show<A, B>;
//                                                                      ~
// 7.1 error TS2344: Type 'B' does not satisfy the constraint 'A'.
//   'B' is only assignable to the non-distributed 'A', but 'A' has been distributed here.

type Fixed<A extends number, B extends A> =
  A extends B ? never : B extends A ? Show<A, B> : never;

type Result = Fixed<number, 0>; // `0 extends ${number}` (compiles on 7.1.2)
```

Fix it by dropping the constraint when it was never needed, or by adding the conditional
check (`B extends A`) that proves it, as `Fixed` does. Source: TypeScript 7.1 announcement
and github.com/microsoft/TypeScript/issues/63708.
