# Forms

Build forms from the **composite fields**. Each one renders the label, the input, the hint or error, and wires
`htmlFor`, `aria-describedby`, `aria-invalid` and `aria-required`. Use the bare primitives (`TextInput`, `Select`, …)
only when you wire that yourself.

Examples: [`examples/forms/form-basic.tsx`](../examples/forms/form-basic.tsx) (two fields and a submit button),
[`examples/forms/form-complete.tsx`](../examples/forms/form-complete.tsx) (every field type, validation errors).

## Pick the field

| Data | Composite |
|---|---|
| Single-line text | `TextField` |
| Email | `EmailField` |
| Password | `PasswordField` |
| Phone number | `PhoneField` |
| Number | `NumberField` |
| Date | `DateField` |
| File | `FileField` |
| Search | `SearchField` |
| Multi-line text | `TextAreaField` |
| One option from a list | `SelectField`, or `RadioGroup` for a few options always visible |
| On/off setting | `ToggleField` |
| A single checkbox (terms, a filter) | `CheckboxField` |
| Several options from a list | `CheckboxGroup` |

`TextField` has no `type` prop: it is always `type="text"`. Use the field for the data instead (`EmailField`,
`PasswordField`, `NumberField`, …).

## Shared props

Every input composite takes these, plus the native attributes of its element (`name`, `value`, `defaultValue`,
`onChange`, `onBlur`, `autoComplete`, `min`, …):

```ts
label: string        // required, visible; a placeholder is not a label (CheckboxField: ReactNode)
hint?: string        // helper text, shown only while there is no error
error?: string       // replaces the hint and sets aria-invalid
required?: boolean   // asterisk (aria-hidden) + required + aria-required
disabled?: boolean
size?: 'sm' | 'md' | 'lg'
inputId?: string     // omit it: an id is generated with useId
```

`ref` reaches the `<input>`, `<select>` or `<textarea>`.

`RadioGroup` and `CheckboxGroup` render a `<fieldset>` and take `legend` instead of `label`, plus `name` and
`options`:

```ts
// RadioGroup
legend: string
name: string
options: RadioOption[]   // { value: string; label: ReactNode; disabled?: boolean }
value?: string           // controlled
defaultValue?: string    // uncontrolled
onChange?: (value: string) => void

// CheckboxGroup
options: CheckboxOption[]   // same shape
value?: string[]
defaultValue?: string[]
onChange?: (value: string[]) => void   // checked values, in options order
```

Their `onChange` receives the value, not an event. Read a `CheckboxGroup` from a form with `FormData.getAll(name)`.

An option's `label` can be any `ReactNode` (an image, a swatch, an `Avatar`). It renders inside a `<label>`, so keep it
phrasing content and give it an accessible name: an `Avatar` (`role="img"` with `aria-label`), an `<img>` with `alt`,
or visually hidden text.

`SelectField` takes `options` (`{ value, label, disabled? }[]`) or `<option>` children, and an optional
`placeholder`.

## Controlled or uncontrolled

Without real-time validation, leave the fields uncontrolled and read the values from the submitted form:

```tsx
function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const email = data.get('email') as string;
}
```

For validation as the user types or fields that depend on each other, control them with `value` and `onChange`.
[UX guidelines](../ux-guidelines.md#validation-and-errors) covers when to show errors.

## Buttons

Submit with `<Button type="submit">`. `Button` renders a native `<button>` with no default `type`, so any other button
inside the form needs `type="button"` or it submits the form too. For a secondary action use `variant="secondary"` or
`variant="ghost"`. `isLoading` disables the button and shows a spinner while the request runs.

## Gotchas

- `SelectField` with a `placeholder` and no value selects the first real option, not the placeholder: the placeholder
  is a disabled `<option value="">`, and a browser never selects a disabled option by default. Pass
  `defaultValue=""` (uncontrolled) or start the state at `''` (controlled) to show the placeholder; `required` then
  blocks the submit until the user picks one.
- `FileField` and `FileInput` are uncontrolled: they take no `value`. Read the files in `onChange`
  (`event.target.files`), and reset the field by resetting its form or remounting it.
- `error` replaces `hint`; the two are never shown together.
- `CheckboxField`'s `label` is a `ReactNode`, so it can hold a link ("I accept the [terms]").
- For a group of related checkboxes, use `CheckboxGroup` rather than several `CheckboxField` in a hand-made
  `<fieldset>`.
- Built-in strings are English. `PasswordField` takes `showPasswordLabel` and `hidePasswordLabel` for its toggle;
  every other visible string (labels, hints, errors, placeholders) comes from your props.
