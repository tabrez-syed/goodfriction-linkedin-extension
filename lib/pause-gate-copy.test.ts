import { describe, expect, it } from 'vitest';
import {
  formatHumanTime,
  getQuote,
  buildPaginationRange,
  type PageDescriptor,
} from '~/lib/pause-gate-copy';

describe('formatHumanTime', () => {
  it('returns "less than a minute" for under 60 seconds', () => {
    expect(formatHumanTime(0)).toBe('less than a minute');
    expect(formatHumanTime(30_000)).toBe('less than a minute');
    expect(formatHumanTime(59_999)).toBe('less than a minute');
  });

  it('returns singular "1 minute" at 60 seconds', () => {
    expect(formatHumanTime(60_000)).toBe('1 minute');
    expect(formatHumanTime(119_999)).toBe('1 minute');
  });

  it('returns plural minutes for 2–59 minutes', () => {
    expect(formatHumanTime(120_000)).toBe('2 minutes');
    expect(formatHumanTime(7 * 60_000)).toBe('7 minutes');
    expect(formatHumanTime(59 * 60_000)).toBe('59 minutes');
  });

  it('returns hours and minutes for 60+ minutes', () => {
    expect(formatHumanTime(60 * 60_000)).toBe('1 hour');
    expect(formatHumanTime(61 * 60_000)).toBe('1 hour, 1 minute');
    expect(formatHumanTime(90 * 60_000)).toBe('1 hour, 30 minutes');
    expect(formatHumanTime(125 * 60_000)).toBe('2 hours, 5 minutes');
  });

  it('drops seconds — rounds down to whole minutes', () => {
    expect(formatHumanTime(3 * 60_000 + 45_000)).toBe('3 minutes');
  });
});

describe('getQuote', () => {
  it('returns a quote with text and attribution', () => {
    const quote = getQuote(0);
    expect(quote).toHaveProperty('text');
    expect(quote).toHaveProperty('attr');
    expect(quote.text.length).toBeGreaterThan(0);
    expect(quote.attr.length).toBeGreaterThan(0);
  });

  it('cycles through quotes without throwing for any index', () => {
    for (let i = 0; i < 20; i++) {
      const quote = getQuote(i);
      expect(quote.text).toBeTruthy();
    }
  });

  it('returns different quotes for consecutive indices', () => {
    const q0 = getQuote(0);
    const q1 = getQuote(1);
    expect(q0.text).not.toBe(q1.text);
  });
});

describe('buildPaginationRange', () => {
  it('marks the current page', () => {
    const range = buildPaginationRange(2);
    const current = range.find((p) => p.state === 'current');
    expect(current).toBeDefined();
    expect(current!.page).toBe(2);
  });

  it('marks pages before current as visited', () => {
    const range = buildPaginationRange(3);
    const visited = range.filter((p) => p.state === 'visited');
    expect(visited.map((p) => p.page)).toEqual([1, 2]);
  });

  it('includes future pages with decreasing opacity', () => {
    const range = buildPaginationRange(2);
    const future = range.filter((p) => p.state === 'future');
    expect(future.length).toBeGreaterThan(3);

    for (let i = 1; i < future.length; i++) {
      expect(future[i].opacity).toBeLessThanOrEqual(future[i - 1].opacity);
    }
  });

  it('shows more future pages as current page increases', () => {
    const rangePage2 = buildPaginationRange(2);
    const rangePage5 = buildPaginationRange(5);
    expect(rangePage5.length).toBeGreaterThan(rangePage2.length);
  });

  it('all future opacities are between 0 and 1 exclusive', () => {
    const range = buildPaginationRange(3);
    const future = range.filter((p) => p.state === 'future');
    for (const p of future) {
      expect(p.opacity).toBeGreaterThan(0);
      expect(p.opacity).toBeLessThan(1);
    }
  });

  it('current and visited pages have opacity 1', () => {
    const range = buildPaginationRange(3);
    const nonFuture = range.filter((p) => p.state !== 'future');
    for (const p of nonFuture) {
      expect(p.opacity).toBe(1);
    }
  });
});
