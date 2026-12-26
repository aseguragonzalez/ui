import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconButton } from './IconButton';

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const meta: Meta<typeof IconButton> = {
  title: 'Primitives/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'ghost', 'accent', 'destructive'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    tooltipPlacement: { control: 'select', options: ['top', 'bottom', 'left', 'right'] },
    disabled: { control: 'boolean' },
    onClick: { action: 'clicked' },
  },
  args: { icon: <CloseIcon />, label: 'Close', variant: 'ghost', size: 'md' },
};

export default meta;
type Story = StoryObj<typeof IconButton>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--ds-space-3)' }}>
      <IconButton icon={<PlusIcon />} label="New (primary)" variant="primary" />
      <IconButton icon={<PlusIcon />} label="New (secondary)" variant="secondary" />
      <IconButton icon={<PlusIcon />} label="New (ghost)" variant="ghost" />
      <IconButton icon={<PlusIcon />} label="New (accent)" variant="accent" />
      <IconButton icon={<CloseIcon />} label="Delete" variant="destructive" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--ds-space-3)', alignItems: 'center' }}>
      <IconButton icon={<PlusIcon />} label="Small" size="sm" variant="secondary" />
      <IconButton icon={<PlusIcon />} label="Medium" size="md" variant="secondary" />
      <IconButton icon={<PlusIcon />} label="Large" size="lg" variant="secondary" />
    </div>
  ),
};

export const WithTooltip: Story = {
  args: { icon: <PlusIcon />, label: 'New conversation', tooltip: true },
};

export const TooltipWithShortcut: Story = {
  args: { icon: <PlusIcon />, label: 'Ask', tooltip: 'Ask (Ctrl+J)', tooltipPlacement: 'bottom' },
};

export const Disabled: Story = {
  args: { icon: <PlusIcon />, label: 'Send', variant: 'primary', disabled: true },
};
