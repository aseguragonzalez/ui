import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Button, IconButton, Sheet, TextArea, ToastProvider } from '@aseguragonzalez/ui';

const HelpIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm-.75-5.5h1.5V14h-1.5v-1.5ZM10 6a2 2 0 0 0-2 2H6.5a3.5 3.5 0 1 1 4.5 3.35v.65h-1.5V10.5a.75.75 0 0 1 .75-.75 1.75 1.75 0 0 0-.25-3.48Z" />
  </svg>
);

const ExpandIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M9 3h4v4M7 13H3V9M13 3 9 7M3 13l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// Below 768px the panel covers the screen as a modal; from 768px up it sits beside the page, which stays usable.
const MOBILE = '(max-width: 767px)';
function useIsMobile() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(MOBILE);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia(MOBILE).matches,
    () => false,
  );
}

// A floating launcher on mobile: lift the toasts above it (52px button + 16px margin + a 16px gap).
export function Providers({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  return <ToastProvider offsetBottom={isMobile ? '5.25rem' : undefined}>{children}</ToastProvider>;
}

export function HelpPanel({ onOpenFullPage }: { onOpenFullPage: () => void }) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const messageRef = useRef<HTMLTextAreaElement>(null);

  return (
    <>
      <IconButton icon={<HelpIcon />} label="Help" tooltip="Help (Ctrl+J)" tooltipPlacement="bottom" onClick={() => setOpen(true)} />

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Help"
        modal={isMobile}
        width={isMobile ? '100%' : '25rem'}
        initialFocusRef={messageRef}
        actions={<IconButton icon={<ExpandIcon />} label="Open in full page" tooltip tooltipPlacement="bottom" onClick={onOpenFullPage} />}
        footer={
          <form onSubmit={(e) => e.preventDefault()} style={{ display: 'flex', gap: 'var(--ds-space-2)' }}>
            <TextArea ref={messageRef} aria-label="Your question" rows={1} autoResize />
            <Button type="submit">Send</Button>
          </form>
        }
      >
        <p>Ask anything about this page.</p>
      </Sheet>
    </>
  );
}
