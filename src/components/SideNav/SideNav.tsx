import { forwardRef, useId } from 'react';
import styles from './SideNav.module.css';
import { ItemLink } from '../shared/ItemLink';
import type { LinkComponent } from '../../primitives/Link/LinkComponent';

export interface SideNavItem {
  key: string;
  label: string;
  href: string;
  icon?: React.ReactNode;
}

export interface SideNavGroup {
  key: string;
  heading?: string;
  items: SideNavItem[];
}

export interface SideNavProps extends Omit<React.ComponentPropsWithoutRef<'nav'>, 'children'> {
  groups: SideNavGroup[];
  /** Current location path, e.g. router pathname. */
  activePath?: string;
  /**
   * `'prefix'` (default): an item is active when `activePath` equals its `href` or starts with `href + '/'`;
   * the longest matching `href` wins, so only one item is active. `'exact'`: only equal paths.
   */
  match?: 'prefix' | 'exact';
  /**
   * `'nav'` (default): compact vertical nav. `'list'`: full-width list of sections for a narrow/mobile index
   * page, with larger touch targets and a trailing chevron on each row.
   */
  layout?: 'nav' | 'list';
  /** Component rendered instead of a plain `<a>`, such as an adapter over the router's link. */
  linkComponent?: LinkComponent;
  'aria-label'?: string;
}

const normalize = (path: string): string => {
  const end = path.search(/[?#]/);
  const bare = end === -1 ? path : path.slice(0, end);
  let length = bare.length;
  while (length > 0 && bare[length - 1] === '/') length -= 1;
  return bare.slice(0, length);
};

const findActiveKey = (
  groups: SideNavGroup[],
  activePath: string | undefined,
  match: 'prefix' | 'exact',
): string | undefined => {
  if (activePath === undefined) return undefined;
  const path = normalize(activePath);
  let best: { key: string; length: number } | undefined;
  for (const group of groups) {
    for (const item of group.items) {
      const href = normalize(item.href);
      const matches = path === href || (match === 'prefix' && href !== '' && path.startsWith(`${href}/`));
      if (matches && (!best || href.length > best.length)) {
        best = { key: `${group.key}\u0000${item.key}`, length: href.length };
      }
    }
  }
  return best?.key;
};

const ChevronIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M6 4L10 8L6 12"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SideNav = forwardRef<HTMLElement, SideNavProps>(
  (
    {
      groups,
      activePath,
      match = 'prefix',
      layout = 'nav',
      linkComponent,
      'aria-label': ariaLabel = 'Section navigation',
      className,
      ...rest
    },
    ref,
  ) => {
    const baseId = useId();
    const activeKey = findActiveKey(groups, activePath, match);
    const classes = [styles.sideNav, layout === 'list' ? styles.list : '', className ?? '']
      .filter(Boolean)
      .join(' ');

    return (
      <nav ref={ref} {...rest} aria-label={ariaLabel} className={classes}>
        {groups.map((group, index) => {
          const headingId = group.heading ? `${baseId}-heading-${index}` : undefined;
          return (
            <div key={group.key} className={styles.group}>
              {group.heading && (
                <p id={headingId} className={styles.heading}>
                  {group.heading}
                </p>
              )}
              <ul className={styles.items} aria-labelledby={headingId}>
                {group.items.map((item) => {
                  const active = activeKey === `${group.key}\u0000${item.key}`;
                  return (
                    <li key={item.key}>
                      <ItemLink
                        linkComponent={linkComponent}
                        href={item.href}
                        className={[styles.link, active ? styles.linkActive : '']
                          .filter(Boolean)
                          .join(' ')}
                        aria-current={active ? 'page' : undefined}
                      >
                        {item.icon && (
                          <span className={styles.icon} aria-hidden="true">
                            {item.icon}
                          </span>
                        )}
                        <span className={styles.label}>{item.label}</span>
                        {layout === 'list' && (
                          <span className={styles.chevron} aria-hidden="true">
                            <ChevronIcon />
                          </span>
                        )}
                      </ItemLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
    );
  },
);

SideNav.displayName = 'SideNav';
export { SideNav };
