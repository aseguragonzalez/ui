import { forwardRef, useCallback, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import styles from './Sheet.module.css';

export type SheetSide = 'right' | 'left';

export interface SheetProps {
  /** Whether the sheet is open. It renders nothing while closed. */
  open: boolean;
  /** Called when the user asks to close it: Escape, the close button or, when `modal`, a click on the backdrop. */
  onClose: () => void;
  /** Heading of the sheet; it also names the dialog. */
  title: React.ReactNode;
  /** The body. It scrolls on its own; the header and the footer stay in place. */
  children: React.ReactNode;
  /** Controls placed in the header, before the close button, such as `IconButton`s. */
  actions?: React.ReactNode;
  /** Content pinned to the bottom of the sheet, such as a form's buttons or a message composer. */
  footer?: React.ReactNode;
  /** Edge the sheet is attached to. Default: `'right'`. */
  side?: SheetSide;
  /** CSS width of the panel, never wider than the viewport. `'100%'` makes it full-screen. Default: `'25rem'`. */
  width?: string;
  /** CSS length between the top of the viewport and the panel, e.g. a fixed navbar's height. Default: `'0px'`. */
  offsetTop?: string;
  /**
   * Non-modal (default): the page behind stays usable, focus can leave the sheet and Escape closes it while the focus
   * is inside. Modal: a backdrop covers the page, Tab is trapped in the sheet and the page doesn't scroll.
   */
  modal?: boolean;
  /** Element focused on open. Default: the first focusable element of the sheet. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Accessible name of the close button. Default: `'Close'`. */
  closeLabel?: string;
}

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export const Sheet = forwardRef<HTMLDivElement, SheetProps>(function Sheet(
  {
    open,
    onClose,
    title,
    children,
    actions,
    footer,
    side = 'right',
    width = '25rem',
    offsetTop = '0px',
    modal = false,
    initialFocusRef,
    closeLabel = 'Close',
  },
  ref,
) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const combinedRef = useCallback(
    (el: HTMLDivElement | null) => {
      panelRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  // Focus moves in on open and back to the trigger on close. On close it returns only when the focus was still in the
  // sheet (or got lost to <body>): a non-modal sheet closed from the page must not pull the focus away from it.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    if (panel) {
      const target = initialFocusRef?.current ?? panel.querySelector<HTMLElement>(FOCUSABLE) ?? panel;
      target.focus();
    }
    return () => {
      const active = document.activeElement;
      const focusWasInside = !active || active === document.body || (panel?.contains(active) ?? false);
      if (focusWasInside && previous && previous.isConnected) previous.focus();
    };
    // initialFocusRef is read once, on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Escape and the modal Tab trap listen on the panel itself, not on the document: a Modal opened from the sheet
  // portals to <body>, so its keys don't reach the sheet and Escape closes only the topmost layer.
  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (!modal || e.key !== 'Tab') return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        e.preventDefault();
        return;
      }
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    panel.addEventListener('keydown', handleKeyDown);
    return () => panel.removeEventListener('keydown', handleKeyDown);
  }, [open, modal]);

  useEffect(() => {
    if (!open || !modal) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open, modal]);

  if (!open) return null;

  const panel = (
    <div
      ref={combinedRef}
      role="dialog"
      aria-modal={modal ? true : undefined}
      aria-labelledby={titleId}
      tabIndex={-1}
      className={[styles.panel, styles[side], modal ? styles.modalPanel : ''].filter(Boolean).join(' ')}
      style={{ width, top: offsetTop }}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <div className={styles.actions}>
          {actions}
          <button type="button" aria-label={closeLabel} className={styles.closeButton} onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      <div className={styles.body}>{children}</div>
      {footer !== undefined && <div className={styles.footer}>{footer}</div>}
    </div>
  );

  return createPortal(
    modal ? (
      <>
        <div className={styles.backdrop} style={{ top: offsetTop }} aria-hidden="true" onClick={onClose} />
        {panel}
      </>
    ) : (
      panel
    ),
    document.body,
  );
});

Sheet.displayName = 'Sheet';
