---
name: ssr-hydration
description: TanStack Form SSR & Hydration patterns - formOptions, createServerValidate, mergeForm and useTransform with Next.js (react-form-nextjs) and TanStack Start (react-form-start)
when-to-use: server-validated forms, merging a Server Action result into the client form, shared client/server form options
keywords: SSR, hydration, TanStack Form, server validation, createServerValidate, mergeForm, useTransform, initialFormState, Next.js, TanStack Start
priority: medium
related: templates/ssr-form.md
---

# TanStack Form SSR & Hydration

Official guide: `guides/ssr` on tanstack.com/form. Packages: `@tanstack/react-form-nextjs` (Next.js App Router) and `@tanstack/react-form-start` (TanStack Start). Both re-export `@tanstack/react-form`.

## formOptions() for Shared Configuration

**Share the form shape between server and client.**

### Purpose
- One `defaultValues` object for the client form and the server validator
- Type inference on both sides

### Key Points
- Import `formOptions` from the framework package (`@tanstack/react-form-nextjs`), also in files the Server Action imports
- It takes the usual form options (`defaultValues`, validators); there is no `initialFormState` option
- Spread it in `useForm({ ...formOpts })` and in `createServerValidate({ ...formOpts, onServerValidate })`

→ See `templates/ssr-form.md` for code examples

---

## createServerValidate() for Server Validation

**Build the validator that runs inside the Server Action.**

### Purpose
- Parse the submitted `FormData` back into typed values
- Run server-only checks (database lookups, rules that must not live in the client)

### Key Points
- Signature: `createServerValidate({ ...formOpts, onServerValidate: ({ value }) => ... })`
- `onServerValidate` returns a string (form error), `{ fields: { name: message } }`, or nothing
- It is the only validator that runs on the server: repeat any client schema check there
- The returned function takes `(formData, info?)`; `info` (`numbers`, `booleans`, `dates`, `arrays`, `files`) tells the parser how to convert string values
- On error it throws `ServerValidateError`; return `e.formState` from the action

→ See `templates/ssr-form.md` for code examples

---

## initialFormState and useActionState

**Initial state of the action.**

### Key Points
- `initialFormState` is a constant exported by `@tanstack/react-form-nextjs`
- Pass it to `useActionState(action, initialFormState)`
- The action returns `e.formState` on validation errors and nothing on success

→ See `templates/ssr-form.md` for code examples

---

## mergeForm() and useTransform() for Hydration

**Merge the server result into the client form.**

### Purpose
- Show server errors (form-level and field-level) in the client form
- Keep what the user typed

### Key Points
- Use both inside `useForm`: `transform: useTransform((baseForm) => mergeForm(baseForm, state!), [state])`
- `useTransform(fn, deps)` is a real hook of the framework package; it is not a value formatter
- `state` comes from `useActionState`
- Every input needs `name={field.name}`: it is the key in the POST body

→ See `templates/ssr-form.md` for code examples

---

## getFormData() (TanStack Start only)

**Read the server result in a route loader.**

### Key Points
- Exported by `@tanstack/react-form-start`, not by the Next.js package
- Call it inside a server function, return the result from the route `loader`, then merge it with `mergeForm` as above
- Next.js does not need it: the Server Action result arrives through `useActionState`

→ See the TanStack Start section of the official SSR guide

---

## Next.js App Router Integration

### Key Points
- The form is a Client Component; the Server Action lives in a `'use server'` file
- `<form action={action as never} onSubmit={() => form.handleSubmit()}>` is the official wiring: the form `action` posts to the Server Action, `handleSubmit()` updates the client form state
- Server errors are not written with `setFieldMeta` (recomputed on validation, so lost): return them from `onServerValidate`
- Return nothing from the action on success; redirect from the page or a client effect
