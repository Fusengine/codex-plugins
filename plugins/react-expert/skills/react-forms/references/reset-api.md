---
name: reset-api
description: TanStack Form Reset API - form.reset(), form.reset(values, { keepDefaultValues }), form.resetField(name)
when-to-use: clearing forms, resetting single fields, resetting after submission, repopulating with async values
keywords: reset, form, field, TanStack Form, clearing state, touched state
priority: medium
related: templates/reset-form.md
---

# TanStack Form Reset API

## form.reset()

**Clear entire form to default state.**

### Purpose
- Reset all form fields to initial values
- Clear validation errors and touched state
- Return to clean form state

### When to Use
- After successful form submission
- When user clicks reset/cancel button
- Clearing multi-step form data

### Key Points
- Resets all fields simultaneously
- Clears touched/error state by default
- Preserves field definitions and structure
- Synchronous operation

→ See `templates/reset-form.md` for code examples

---

## form.reset(values)

**Reset form to given values, which become the new defaults.** Signature: `form.reset(values?: TFormData, opts?: { keepDefaultValues?: boolean })`.

### Purpose
- Repopulate form with fresh data
- Reset to predefined values (not empty)
- Update initial state after async data loads

### When to Use
- Loading form data from API then resetting
- Switching between different records
- Reinitializing with different defaults
- Pre-filling forms after async fetch

### Key Points
- Takes the whole values object (`TFormData`), not a partial and not `{ defaultValue }`
- Updates the defaults too, so a later `form.reset()` returns to these values
- `useForm` re-applies its options on every render of the host component, and an untouched form takes the `defaultValues` option back: keep the current defaults in state (or query data) and pass them as `defaultValues`, then call `form.reset(values)` as well
- `{ keepDefaultValues: true }` resets the values but keeps the old defaults
- Can be called after async operations complete
- Useful with useQuery or async state

→ See `templates/reset-form.md` for code examples

---

## form.resetField(name)

**Clear specific field without affecting others.** There is no `field.reset()`: call `form.resetField('email')` (or `field.form.resetField(field.name)` inside a render prop).

### Purpose
- Reset single field to default
- Clear field validation error
- Clear field touched state

### When to Use
- User clears one specific field
- Conditional field reset based on other field changes
- Dynamic field management in complex forms

### Key Points
- Resets the field value and meta (touched, errors) to the default
- Preserves other fields' state
- Can be called from any event handler

→ See `templates/reset-form.md` for code examples

---

## Touched State Handling

**Control whether reset clears touched/error tracking.**

### Default Behavior
- `form.reset()` clears touched state
- `form.reset()` clears validation errors
- Form returns to pristine state

### When to Preserve Touched State
- User validation feedback should persist
- Show errors without clearing touched flags
- Manual touched state management needed

### Key Points
- Reset is complete (state + touched + errors)
- Granular control via `form.resetField(name)` for one field
- Consider UX when choosing reset scope

→ See `templates/reset-form.md` for advanced patterns

---

## Reset After Successful Submission

**Clear form once server confirms success.**

### Purpose
- Prevent duplicate submissions
- Clear form for next entry
- Reset UI to initial state

### When to Use
- After mutation succeeds
- After successful API response
- In form action completion handler

### Key Points
- Call reset() in success callback
- Pair with useActionState for state management
- Clear optimistic state if applicable
- Consider user notification before clearing

→ See `templates/reset-form.md` for submission patterns

---

## Async Value Loading

**Reset form with values loaded from API.**

### Purpose
- Fetch data, then reset form with fetched values
- Handle delayed data loading
- Preserve form structure while updating values

### When to Use
- Edit forms (load data, populate, allow reset)
- Refreshing form data
- Loading dependent form values
- User clicks reload/refresh

### Key Points
- Use `form.reset(asyncData)`, and pass the same data as the `defaultValues` option (state or query data) so a re-render does not undo it
- Must be called after async operation completes
- Works with useQuery, fetch, or any async source
- Updates form baseline for dirty state tracking

→ See `templates/reset-form.md` for async examples

---

## Migration from useState

| Old Pattern | New Pattern |
|-------------|-------------|
| `useState` + manual clear | `form.reset()` |
| Multiple `setFieldValue()` | `form.reset(data)` |
| Manual field cleanup | `form.resetField('name')` |
| Manual touched tracking | Built-in with form.reset() |

---

## Where to Find Code Templates?

→ `templates/reset-form.md` - Complete reset patterns and examples
