import { resolve as resolvePath } from 'node:path';
import { contrast, ruleCases, stylesheet } from '../../test/contrast';

const rule = stylesheet(resolvePath(import.meta.dirname, 'SideNav.module.css'));

describe('SideNav active link contrast', () => {
  it.each(ruleCases(rule, ['.linkActive:hover']))('$name reaches 4.5:1', ({ foreground, background }) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
});
