# Accessibility

Every component targets **WCAG 2.1 Level AA**. axe-core runs on every test suite in `error` mode, meaning any accessibility violation fails the test — not just warns.

This document explains the patterns built into the library and what you need to do as a consumer to keep your UI accessible.

## Use composites for forms

The most impactful decision you can make is using **composite components** instead of bare primitives for form fields.

```tsx
// Bad — you are responsible for all ARIA wiring
<div>
  <Label htmlFor="email">Email</Label>
  <TextInput id="email" aria-describedby="email-hint email-error" aria-invalid={!!error} />
  <Hint id="email-hint">We will never share your email.</Hint>
  <ErrorMessage id="email-error">{error}</ErrorMessage>
</div>

// Good — all ARIA wiring is automatic
<EmailField
  label="Email"
  hint="We will never share your email."
  error={error}
/>
```

Composites (`TextField`, `EmailField`, `CheckboxField`, `CheckboxGroup`, `RadioGroup`, `SelectField`, `ToggleField`, `PasswordField`, `DateField`, etc.) automatically:

- Generate unique `id`, `htmlFor`, `aria-describedby`, `aria-invalid`, and `aria-required`
- Link hint and error message via `aria-describedby`
- Mark required fields with `aria-required="true"` and a visible asterisk (`aria-hidden` on the asterisk)

## Labels are mandatory

Every form field must have a visible label. Placeholder text is not a substitute — it disappears on input and is not reliably announced by screen readers.

```tsx
// Bad — no label
<TextField placeholder="Enter your name" />

// Good — visible label
<TextField label="Full name" placeholder="e.g. Jane Smith" />
```

For icon-only buttons, use `aria-label`:

```tsx
<Button variant="ghost" aria-label="Close dialog">
  <CloseIcon aria-hidden />
</Button>
```

## Error messages

Always pass the error message via the `error` prop rather than rendering it separately. The composite wires it with `aria-describedby` and sets `aria-invalid="true"` on the input, so screen readers announce the error when the field is focused.

```tsx
<TextField
  label="Username"
  value={username}
  onChange={e => setUsername(e.target.value)}
  error={errors.username}   // announced automatically
/>
```

Never rely on color alone to communicate an error — the border turns red AND the error text appears AND `aria-invalid` is set.

## Keyboard navigation

All interactive components support full keyboard navigation:

| Component | Keys |
|---|---|
| `Button`, form inputs | `Tab` / `Shift+Tab` to move focus |
| `Tabs` | `Arrow Left` / `Arrow Right` to move between tabs, `Home` / `End` for the first and last, `Tab` to enter the panel |
| `Modal` | Focus is trapped inside; `Escape` closes; focus returns to the trigger on close |
| `Sheet` | Non-modal: `Tab` moves freely between the page and the sheet, `Escape` closes while focus is inside; `modal` traps focus like `Modal`. Focus returns to the trigger on close |
| `Tooltip` | Appears on focus and hover of its child, which must be focusable; does not trap focus |
| `Select` | Native browser keyboard support (arrow keys, type to jump) |
| `RadioGroup` | Arrow keys to move the selection (native radio buttons) |

Do not suppress the focus outline. Interactive components draw a `:focus-visible` ring from the `--ds-focus-ring-*` tokens; if you override `--ds-color-action-focus-ring`, check it still reaches 3:1 against your surfaces.

## Focus management

### Modal

`Modal` traps focus inside while open and restores it to the element that opened the dialog when closed. Do not set `autoFocus` inside modals: on open, focus goes to the first focusable element, the close button in the header.

```tsx
const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Open settings</Button>

<Modal open={open} onClose={() => setOpen(false)} title="Settings">
  <ModalBody>…</ModalBody>
  <ModalFooter>
    <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
    <Button variant="primary">Save</Button>
  </ModalFooter>
</Modal>
```

### Sheet

`Sheet` renders `role="dialog"` named by its `title`, with `aria-modal="true"` only when `modal`. On open, focus goes
to `initialFocusRef` (e.g. the message box of a chat panel) or to the first focusable element; on close it returns
to the element that opened the sheet, unless the user had already moved the focus to the page.

### Icon-only buttons

A button with no visible text needs an accessible name. `IconButton` makes it required (`label`, rendered as
`aria-label`) and hides the icon from assistive technology. `tooltip` shows the label, or other short content such
as a keyboard shortcut, on hover and focus; it describes the button and never replaces `label`.

```tsx
<IconButton icon={<CloseIcon />} label="Close panel" />
<IconButton icon={<SendIcon />} label="Send" variant="primary" tooltip="Send (Enter)" />
```

### Toast

`ToastProvider` renders every toast in one `aria-live="polite"` region, whatever the variant, so no toast interrupts
the screen reader. A message the user must not miss (a failed save, an expired session) belongs in an `Alert`
(`variant="error"` renders `role="alert"`) or in the field's `error`, not only in a toast.

```tsx
const toast = useToast();
toast.show({ message: 'Profile saved.', variant: 'success' });
```

## Color contrast

Semantic text and background token pairs are designed to meet the 4.5:1 minimum ratio required for normal text (AA). Key pairs:

- `--ds-color-text-default` on `--ds-color-bg-page`: 17.0:1
- `--ds-color-text-muted` on `--ds-color-bg-surface`: 4.8:1
- `--ds-color-text-on-action` on `--ds-color-action-primary` (default blue): 7.2:1 light, 5.1:1 dark
- `--ds-color-text-action` on `--ds-color-action-primary-subtle` (secondary and ghost button hover): 6.6:1 light, 6.8:1 dark

If you override brand colors, verify the contrast ratio using a tool like [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/). The minimum for body text is 4.5:1; for large text (18px+ regular or 14px+ bold) it is 3:1.

## Semantic HTML and landmark regions

Use `Heading` with the correct `level` prop to maintain a logical document outline. Do not skip levels for visual reasons — use the `size` prop instead:

```tsx
// Visually large but semantically h2 in the document outline
<Heading level={2} size="xl">Section title</Heading>
```

Wrap content areas in landmark elements (`<main>`, `<nav>`, `<aside>`, etc.) so screen reader users can jump between regions. `AppShell` renders `<main>` (and `<footer>` for its `footer`), `Navbar` a `<header>` with a `<nav>`, `Sidebar` an `<aside>` with a `<nav>`, and `SideNav` and `Breadcrumb` a `<nav>`.

## Motion and animation

The stylesheet respects `prefers-reduced-motion`: under `reduce`, it shortens every animation and transition on the page (yours included) to 0.01ms. `Carousel`'s `autoplay` keeps advancing under `reduce` (it pauses only on hover and focus), so leave it off or offer a way to stop it.

## Testing accessibility in your app

The package's own tests run axe on every component. In your app, run [jest-axe](https://github.com/nickcolley/jest-axe) or a similar check in component tests. For end-to-end accessibility testing, consider adding [axe-playwright](https://github.com/abhinaba-ghosh/axe-playwright) to your Playwright suite. For manual audits, use the browser extension for [axe DevTools](https://www.deque.com/axe/devtools/) or run a Lighthouse audit in Chrome DevTools (Accessibility section).

The most common issues in consumer apps are:
1. Missing or wrong labels on custom interactive elements
2. Insufficient color contrast on custom-themed colors
3. Focus not returning to the trigger after closing a dialog
4. Dynamic content changes (errors, live regions) not announced
