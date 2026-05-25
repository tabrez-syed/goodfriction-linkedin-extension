import { describe, expect, it } from 'vitest';
import { formatPageCount } from '~/lib/widget-display';

describe('formatPageCount', () => {
  it('renders zero with plural noun', () => {
    expect(formatPageCount(0)).toBe('0 pages');
  });

  it('renders one with singular noun', () => {
    expect(formatPageCount(1)).toBe('1 page');
  });

  it('renders many with plural noun', () => {
    expect(formatPageCount(4)).toBe('4 pages');
  });
});
