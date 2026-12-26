import { forwardRef } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '../Button/Button';
import { Tooltip, type TooltipPlacement } from '../Tooltip/Tooltip';
import styles from './IconButton.module.css';

export interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** The icon. Rendered `aria-hidden`: `label` is the button's accessible name. */
  icon: React.ReactNode;
  /** Accessible name of the button (its `aria-label`). Required: the button has no visible text. */
  label: string;
  /** Same variants as `Button`. Default: `'ghost'`. */
  variant?: ButtonVariant;
  /** Same heights as `Button` (2, 2.5 and 3rem), as a square. Default: `'md'`. */
  size?: ButtonSize;
  /**
   * Shows a tooltip on hover and focus. `true` shows `label`; a node shows that content instead, e.g. the label and a
   * keyboard shortcut. The tooltip describes the button (`aria-describedby`); it never replaces `label`.
   */
  tooltip?: boolean | React.ReactNode;
  /** Where the tooltip opens. Default: `'top'`. */
  tooltipPlacement?: TooltipPlacement;
}

/** A square, icon-only `Button` with a required accessible name and an optional tooltip. */
const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    { icon, label, variant = 'ghost', size = 'md', tooltip, tooltipPlacement = 'top', className, ...nativeProps },
    ref,
  ) => {
    const button = (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        aria-label={label}
        className={[styles.iconButton, styles[size], className ?? ''].filter(Boolean).join(' ')}
        {...nativeProps}
      >
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      </Button>
    );

    if (tooltip === undefined || tooltip === false) return button;
    return (
      <Tooltip content={tooltip === true ? label : tooltip} placement={tooltipPlacement}>
        {button}
      </Tooltip>
    );
  },
);

IconButton.displayName = 'IconButton';

export { IconButton };
