---
name: linked-fields
description: TanStack Form linked fields - cross-field validation and dependencies
when-to-use: forms with dependent fields, cross-field validation, dynamic field relationships
keywords: linked fields, cross-field validation, dependent fields, fieldApi, field dependencies
priority: high
related: templates/linked-fields-form.md
---

# TanStack Form Linked Fields

## Cross-Field Validation Concept

**Validation that depends on multiple field values.**

### Purpose
- Validate one field based on another field's value
- Create dependent field relationships
- Implement complex validation rules
- Build dynamic forms where fields affect each other

### When to Use
- Password and confirm password matching
- Date ranges (start before end)
- Country and province/state selection
- Conditional field requirements
- Price and discount validation

### Key Points
- Access other field values using `fieldApi.form.getFieldValue()`
- Validate at the field level or form level
- Re-validate when dependencies change: `onChangeListenTo` / `onBlurListenTo`
- Dependencies must be listed explicitly there

---

## Common Patterns

### Password/Confirm Password

Uses `fieldApi.form.getFieldValue()` to access the password field value and validate the confirm password field matches it.

### Country/Province Dependencies

When a user selects a country, the province dropdown becomes dependent: its options come from the current country (`form.Subscribe` on `values.country`), and a `listeners.onChange` on the country field clears the province with `form.setFieldValue('province', '')`.

### Start Date/End Date Validation

The end date must be after the start date. Put the rule in one form-level schema (`.refine(..., { path: ['endDate'] })`): the issue lands on the end date field and every change re-validates both.

### Dynamic Field Dependencies

When one field changes, dependent fields may need re-validation. Use `onChangeListenTo` to re-validate a related field, `form.Subscribe` to render fields that depend on others, and `form.getFieldValue()` inside validators to decide which fields are required.

---

## Implementation Approach

Field validation functions receive the field value as their argument. To validate against another field, call `fieldApi.form.getFieldValue('fieldName')` inside the validator function to read the other value. Reading it does not create a link: list the other field in `onChangeListenTo` (or `onBlurListenTo`) so the validator re-runs when that field changes:

```tsx
<form.Field
  name="confirmPassword"
  validators={{
    onChangeListenTo: ['password'],
    onChange: ({ value, fieldApi }) =>
      value !== fieldApi.form.getFieldValue('password') ? 'Passwords do not match' : undefined,
  }}
/>
```

To change another field (reset the province when the country changes), use a `listeners.onChange` on the source field. To validate a relation in one place, use a form-level schema with `.refine` and a `path`.

---

→ See `templates/linked-fields-form.md` for code examples
