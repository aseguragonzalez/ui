# Feedback: toasts, alerts and confirmation modals

Examples: [`examples/feedback/toast-usage.tsx`](../examples/feedback/toast-usage.tsx),
[`examples/feedback/alert-inline.tsx`](../examples/feedback/alert-inline.tsx),
[`examples/feedback/modal-confirm.tsx`](../examples/feedback/modal-confirm.tsx).

| Pattern | When |
|---|---|
| Toast | Short-lived result of something the user just did (saved, deleted, copied). Goes away on its own. |
| `Alert` | A state of the page the user should know about or fix (form error summary, degraded service). Stays until the state changes or the user dismisses it. |
| `Banner` | A page-level announcement with a headline, a description and call-to-action buttons. |
| `Modal` | A decision the user must take before going on, such as confirming a destructive action. |

## Toast

`ToastProvider` has to be an ancestor of every component that calls `useToast()`; the hook throws outside it. Put it
near the root:

```tsx
createRoot(document.getElementById('root')!).render(
  <ToastProvider>
    <App />
  </ToastProvider>,
);
```

```ts
const { show, dismiss } = useToast();

show({ message: 'Changes saved.', variant: 'success' });

const id = show({ message: 'Exporting…', variant: 'info', duration: 0 }); // stays until dismissed
dismiss(id);
```

- `variant`: `'info' | 'success' | 'warning' | 'error'`, default `'info'`.
- `duration`: ms before it closes, default `5000`; `0` keeps it until `dismiss(id)` or the user closes it. The timer
  pauses while the toast is hovered or focused.
- `ToastProvider` props: `maxToasts` (default 5; the oldest is dropped), `dismissLabel` (default
  `'Close notification'`), `regionLabel` (default `'Notifications'`) and `offsetBottom`.
- Toasts stack at the bottom right, above the device's bottom safe area. `offsetBottom` (a CSS length, default
  `var(--ds-space-5)`) lifts them, e.g. above a floating button: `<ToastProvider offsetBottom="5.25rem">`.

Toasts render through a portal in a single `aria-live="polite"` region, whatever their variant: an error toast does
not interrupt the screen reader. Use an `Alert` for an error the user must not miss.

## Alert

An inline message rendered where you place it:

```tsx
<Alert variant="warning" title="Degraded service">
  Some reports may show stale data.
</Alert>

{visible && (
  <Alert variant="error" title="Could not save" onDismiss={() => setVisible(false)} dismissLabel="Dismiss error">
    Check your connection and try again.
  </Alert>
)}
```

`variant` is required. `'error'` and `'warning'` render `role="alert"` (assertive), `'success'` and `'info'`
`role="status"` (polite); pass `role` to override. `onDismiss` shows a close button (`dismissLabel`, default
`'Close alert'`); removing the alert is up to you.

## Confirmation modal

```tsx
<Modal open={open} onClose={() => setOpen(false)} title="Delete project" size="sm">
  <ModalBody>
    <p>This cannot be undone.</p>
  </ModalBody>
  <ModalFooter>
    <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
    <Button variant="destructive" onClick={handleDelete} isLoading={deleting}>Delete project</Button>
  </ModalFooter>
</Modal>
```

- `title` is required; it labels the dialog. `size`: `'sm' | 'md' | 'lg'`, default `'md'`. `closeLabel` names the ✕
  button (default `'Close'`).
- `onClose` runs on Escape, a click on the backdrop and the ✕ button. The modal renders nothing while `open` is false.
- On open, focus moves to the first focusable element, which is the ✕ button; Tab is trapped inside; on close, focus
  returns to the element that had it. Don't move focus yourself.
- A button that turns `isLoading` keeps the focus in the dialog, so Escape and Tab keep working while it loads.
- Put Cancel first and the confirming action last; a destructive action uses `variant="destructive"` and names what
  it does ("Delete project", not "OK").
