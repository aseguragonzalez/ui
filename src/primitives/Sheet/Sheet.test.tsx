import { useRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Sheet, type SheetProps } from './Sheet';
import { Modal } from '../Modal/Modal';

function Harness({ onCloseSpy = vi.fn(), ...props }: Partial<SheetProps> & { onCloseSpy?: () => void }) {
  const [open, setOpen] = useState(false);
  const close = () => {
    onCloseSpy();
    setOpen(false);
  };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open panel
      </button>
      <button type="button">Page action</button>
      <Sheet
        title="Assistant"
        actions={<button type="button">New</button>}
        footer={<input aria-label="Message" />}
        {...props}
        open={open}
        onClose={close}
      >
        <p>Body</p>
        <button type="button">Body action</button>
      </Sheet>
    </>
  );
}

describe('Sheet', () => {
  describe('rendering', () => {
    it('renders nothing while closed', () => {
      render(<Sheet open={false} onClose={() => {}} title="Panel">Body</Sheet>);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('is a non-modal dialog named by its title by default', () => {
      render(<Sheet open onClose={() => {}} title="Panel">Body</Sheet>);
      const dialog = screen.getByRole('dialog', { name: 'Panel' });
      expect(dialog).not.toHaveAttribute('aria-modal');
      expect(screen.getByRole('heading', { level: 2, name: 'Panel' })).toBeInTheDocument();
    });

    it('renders the actions before the close button, the body and the footer', () => {
      render(
        <Sheet open onClose={() => {}} title="Panel" actions={<button>New</button>} footer={<p>Footer</p>}>
          <p>Body</p>
        </Sheet>,
      );
      const buttons = screen.getAllByRole('button');
      expect(buttons.map((b) => b.textContent || b.getAttribute('aria-label'))).toEqual(['New', 'Close']);
      expect(screen.getByText('Body')).toBeInTheDocument();
      expect(screen.getByText('Footer')).toBeInTheDocument();
    });

    it('applies side, width and offsetTop', () => {
      render(
        <Sheet open onClose={() => {}} title="Panel" side="left" width="20rem" offsetTop="4rem">
          Body
        </Sheet>,
      );
      const dialog = screen.getByRole('dialog');
      expect(dialog.className).toMatch(/left/);
      expect(dialog.style.width).toBe('20rem');
      expect(dialog.style.top).toBe('4rem');
    });

    it('defaults to the right side and 25rem', () => {
      render(<Sheet open onClose={() => {}} title="Panel">Body</Sheet>);
      const dialog = screen.getByRole('dialog');
      expect(dialog.className).toMatch(/right/);
      expect(dialog.style.width).toBe('25rem');
    });

    it('uses closeLabel for the close button', () => {
      render(<Sheet open onClose={() => {}} title="Panel" closeLabel="Cerrar">Body</Sheet>);
      expect(screen.getByRole('button', { name: 'Cerrar' })).toBeInTheDocument();
    });
  });

  describe('focus', () => {
    it('moves focus to the first focusable element on open', async () => {
      render(<Harness />);
      await userEvent.click(screen.getByRole('button', { name: 'Open panel' }));
      expect(screen.getByRole('button', { name: 'New' })).toHaveFocus();
    });

    it('focuses initialFocusRef on open', async () => {
      function WithInitialFocus() {
        const [open, setOpen] = useState(false);
        const inputRef = useRef<HTMLTextAreaElement>(null);
        return (
          <>
            <button onClick={() => setOpen(true)}>Open panel</button>
            <Sheet
              open={open}
              onClose={() => setOpen(false)}
              title="Panel"
              initialFocusRef={inputRef}
              footer={<textarea ref={inputRef} aria-label="Message" />}
            >
              Body
            </Sheet>
          </>
        );
      }
      render(<WithInitialFocus />);
      await userEvent.click(screen.getByRole('button', { name: 'Open panel' }));
      expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();
    });

    it('returns focus to the trigger when closed with the close button', async () => {
      render(<Harness />);
      const trigger = screen.getByRole('button', { name: 'Open panel' });
      await userEvent.click(trigger);
      await userEvent.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });

    it('non-modal: lets focus leave to the page and does not pull it back on close', async () => {
      function ClosedFromPage() {
        const [open, setOpen] = useState(false);
        return (
          <>
            <button onClick={() => setOpen(true)}>Open panel</button>
            <button onClick={() => setOpen(false)}>Close from page</button>
            <Sheet open={open} onClose={() => setOpen(false)} title="Panel">
              <button>Inside</button>
            </Sheet>
          </>
        );
      }
      render(<ClosedFromPage />);
      await userEvent.click(screen.getByRole('button', { name: 'Open panel' }));
      const pageButton = screen.getByRole('button', { name: 'Close from page' });
      await userEvent.click(pageButton);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(pageButton).toHaveFocus();
    });

    it('non-modal: does not trap Tab', async () => {
      render(<Harness />);
      await userEvent.click(screen.getByRole('button', { name: 'Open panel' }));
      screen.getByRole('textbox', { name: 'Message' }).focus();
      await userEvent.tab();
      expect(screen.getByRole('dialog')).not.toContainElement(document.activeElement as HTMLElement);
    });

    it('modal: traps Tab inside the sheet', async () => {
      render(<Harness modal />);
      await userEvent.click(screen.getByRole('button', { name: 'Open panel' }));
      const dialog = screen.getByRole('dialog');
      screen.getByRole('textbox', { name: 'Message' }).focus();
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'New' })).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    });
  });

  describe('Escape', () => {
    it('closes when the focus is inside and returns focus to the trigger', async () => {
      const onCloseSpy = vi.fn();
      render(<Harness onCloseSpy={onCloseSpy} />);
      const trigger = screen.getByRole('button', { name: 'Open panel' });
      await userEvent.click(trigger);
      await userEvent.keyboard('{Escape}');
      expect(onCloseSpy).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });

    it('non-modal: is ignored while the focus is on the page', async () => {
      const onCloseSpy = vi.fn();
      render(<Harness onCloseSpy={onCloseSpy} />);
      await userEvent.click(screen.getByRole('button', { name: 'Open panel' }));
      screen.getByRole('button', { name: 'Page action' }).focus();
      await userEvent.keyboard('{Escape}');
      expect(onCloseSpy).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('closes only a Modal opened from the sheet, not the sheet', async () => {
      function SheetWithModal() {
        const [modalOpen, setModalOpen] = useState(false);
        return (
          <Sheet open onClose={() => {}} title="Panel">
            <button onClick={() => setModalOpen(true)}>Confirm</button>
            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Sure?">
              <p>Text</p>
            </Modal>
          </Sheet>
        );
      }
      render(<SheetWithModal />);
      await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
      expect(screen.getByRole('dialog', { name: 'Sure?' })).toBeInTheDocument();
      await userEvent.keyboard('{Escape}');
      expect(screen.queryByRole('dialog', { name: 'Sure?' })).not.toBeInTheDocument();
      expect(screen.getByRole('dialog', { name: 'Panel' })).toBeInTheDocument();
    });
  });

  describe('modal', () => {
    it('sets aria-modal, locks the page scroll and closes on a backdrop click', async () => {
      const onCloseSpy = vi.fn();
      render(<Harness modal onCloseSpy={onCloseSpy} />);
      await userEvent.click(screen.getByRole('button', { name: 'Open panel' }));
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
      expect(document.body.style.overflow).toBe('hidden');
      const backdrop = document.body.querySelector('[aria-hidden="true"]:not(svg)') as HTMLElement;
      await userEvent.click(backdrop);
      expect(onCloseSpy).toHaveBeenCalledTimes(1);
      expect(document.body.style.overflow).toBe('');
    });

    it('non-modal: leaves the page scroll alone', () => {
      render(<Sheet open onClose={() => {}} title="Panel">Body</Sheet>);
      expect(document.body.style.overflow).toBe('');
    });
  });

  describe('accessibility', () => {
    it('has no axe violations, non-modal', async () => {
      const { baseElement } = render(
        <Sheet open onClose={() => {}} title="Panel" actions={<button>New</button>} footer={<button>Send</button>}>
          <p>Body</p>
        </Sheet>,
      );
      expect(await axe(baseElement)).toHaveNoViolations();
    });

    it('has no axe violations, modal', async () => {
      const { baseElement } = render(
        <Sheet open modal onClose={() => {}} title="Panel" width="100%">
          <p>Body</p>
        </Sheet>,
      );
      expect(await axe(baseElement)).toHaveNoViolations();
    });
  });
});
