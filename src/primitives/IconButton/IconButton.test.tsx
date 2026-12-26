import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { IconButton } from './IconButton';

const icon = (
  <svg width="16" height="16" viewBox="0 0 16 16">
    <path d="M2 8h12" stroke="currentColor" />
  </svg>
);

describe('IconButton', () => {
  it('uses label as the accessible name and hides the icon', () => {
    render(<IconButton icon={icon} label="New conversation" />);
    const button = screen.getByRole('button', { name: 'New conversation' });
    expect(button).toHaveAttribute('aria-label', 'New conversation');
    expect(button.querySelector('[aria-hidden="true"] svg')).not.toBeNull();
  });

  it('defaults to the ghost variant and md size', () => {
    render(<IconButton icon={icon} label="Close" />);
    expect(screen.getByRole('button').className).toMatch(/ghost/);
    expect(screen.getByRole('button').className).toMatch(/md/);
  });

  it('accepts the Button variants and sizes', () => {
    render(<IconButton icon={icon} label="Send" variant="primary" size="lg" />);
    expect(screen.getByRole('button').className).toMatch(/primary/);
    expect(screen.getByRole('button').className).toMatch(/lg/);
  });

  it('calls onClick and supports disabled', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<IconButton icon={icon} label="Send" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<IconButton icon={icon} label="Send" onClick={onClick} disabled />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('forwards the ref to the button, with and without a tooltip', () => {
    const ref = createRef<HTMLButtonElement>();
    const { rerender } = render(<IconButton ref={ref} icon={icon} label="Expand" />);
    expect(ref.current).toBe(screen.getByRole('button'));
    rerender(<IconButton ref={ref} icon={icon} label="Expand" tooltip />);
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('has no tooltip unless asked for one', () => {
    render(<IconButton icon={icon} label="Close" />);
    expect(screen.queryByRole('tooltip', { hidden: true })).not.toBeInTheDocument();
  });

  describe('tooltip', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('tooltip shows the label on focus and describes the button', () => {
      render(<IconButton icon={icon} label="Open in full page" tooltip />);
      const button = screen.getByRole('button', { name: 'Open in full page' });
      fireEvent.focus(button);
      act(() => vi.advanceTimersByTime(250));
      const tooltip = screen.getByRole('tooltip');
      expect(tooltip).toHaveTextContent('Open in full page');
      expect(button).toHaveAttribute('aria-describedby', tooltip.id);
    });

    it('a node tooltip replaces the content but not the name', () => {
      render(<IconButton icon={icon} label="Ask" tooltip="Ask (Ctrl+J)" />);
      const button = screen.getByRole('button', { name: 'Ask' });
      fireEvent.mouseEnter(button);
      act(() => vi.advanceTimersByTime(250));
      expect(screen.getByRole('tooltip')).toHaveTextContent('Ask (Ctrl+J)');
    });
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <IconButton icon={icon} label="Close" />
        <IconButton icon={icon} label="Send" variant="primary" tooltip />
        <IconButton icon={icon} label="Delete" variant="destructive" size="sm" disabled />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
