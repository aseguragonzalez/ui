import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Sheet } from './Sheet';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { TextArea } from '../TextArea/TextArea';

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const meta: Meta<typeof Sheet> = {
  title: 'Primitives/Sheet',
  component: Sheet,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Sheet>;

function SheetDemo(props: Partial<React.ComponentProps<typeof Sheet>>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open panel</Button>
      <p>The page stays usable while a non-modal sheet is open.</p>
      <Button variant="secondary">A page action</Button>
      <Sheet
        title="Assistant"
        actions={<IconButton icon={<PlusIcon />} label="New conversation" tooltip tooltipPlacement="bottom" />}
        footer={
          <div style={{ display: 'flex', gap: 'var(--ds-space-2)' }}>
            <TextArea aria-label="Message" rows={1} autoResize />
            <Button>Send</Button>
          </div>
        }
        {...props}
        open={open}
        onClose={() => setOpen(false)}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Paragraph {i + 1} of the body, which scrolls on its own.</p>
        ))}
      </Sheet>
    </>
  );
}

export const Default: Story = {
  render: () => <SheetDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Open panel' });
    await userEvent.click(trigger);
    const body = within(document.body);
    await waitFor(() => expect(body.getByRole('dialog', { name: 'Assistant' })).toBeInTheDocument());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};

export const Left: Story = {
  render: () => <SheetDemo side="left" width="20rem" title="Conversations" footer={undefined} actions={undefined} />,
};

export const Modal: Story = {
  render: () => <SheetDemo modal />,
};

export const FullScreen: Story = {
  render: () => <SheetDemo modal width="100%" />,
};

export const BelowNavbar: Story = {
  render: () => <SheetDemo offsetTop="4rem" />,
};
