// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { renderPageBreak } from '~/lib/pause-gate-renderer';
import type { PageDescriptor, Quote } from '~/lib/pause-gate-copy';

function makeRange(currentPage: number): PageDescriptor[] {
  const pages: PageDescriptor[] = [];
  for (let i = 1; i <= currentPage + 4; i++) {
    if (i < currentPage) pages.push({ page: i, state: 'visited', opacity: 1 });
    else if (i === currentPage) pages.push({ page: i, state: 'current', opacity: 1 });
    else pages.push({ page: i, state: 'future', opacity: 0.5 });
  }
  return pages;
}

const DEFAULT_QUOTE: Quote = { text: 'Test quote text.', attr: 'Test Author' };

function render(overrides = {}) {
  return renderPageBreak({
    pageCount: 2,
    humanTime: '3 minutes',
    quote: DEFAULT_QUOTE,
    paginationRange: makeRange(2),
    ...overrides,
  });
}

describe('renderPageBreak', () => {
  it('returns a section element with the pause-gate data attribute', () => {
    const el = render();
    expect(el.tagName).toBe('SECTION');
    expect(el.getAttribute('data-gf-page-break')).toBe('true');
  });

  it('renders the pagination row with correct number of page indicators', () => {
    const range = makeRange(3);
    const el = render({ paginationRange: range });
    const pages = el.querySelectorAll('[data-gf-page]');
    expect(pages.length).toBe(range.length);
  });

  it('marks the current page indicator', () => {
    const el = render({ pageCount: 2, paginationRange: makeRange(2) });
    const current = el.querySelector('[data-gf-page-state="current"]');
    expect(current).not.toBeNull();
    expect(current!.textContent).toBe('2');
  });

  it('marks visited pages', () => {
    const el = render({ pageCount: 3, paginationRange: makeRange(3) });
    const visited = el.querySelectorAll('[data-gf-page-state="visited"]');
    expect(visited.length).toBe(2);
  });

  it('applies decreasing opacity to future page indicators with a legibility floor', () => {
    const range: PageDescriptor[] = [
      { page: 1, state: 'visited', opacity: 1 },
      { page: 2, state: 'current', opacity: 1 },
      { page: 3, state: 'future', opacity: 0.8 },
      { page: 4, state: 'future', opacity: 0.6 },
      { page: 5, state: 'future', opacity: 0.2 },
    ];
    const el = render({ paginationRange: range });
    const futures = el.querySelectorAll('[data-gf-page-state="future"]');
    expect(futures.length).toBe(3);
    expect((futures[0] as HTMLElement).style.opacity).toBe('0.8');
    expect((futures[1] as HTMLElement).style.opacity).toBe('0.6');
    // Floored at 0.5 so distant pages remain readable
    expect((futures[2] as HTMLElement).style.opacity).toBe('0.5');
  });

  it('renders the trailing dots indicator', () => {
    const el = render();
    const dots = el.querySelector('[data-gf-dots]');
    expect(dots).not.toBeNull();
  });

  it('displays time and page in a context line', () => {
    const el = render({ humanTime: '7 minutes', pageCount: 3 });
    const time = el.querySelector('[data-gf-time]');
    expect(time).not.toBeNull();
    expect(time!.textContent).toContain('7 minutes');
    expect(time!.textContent).toContain('Page 3');
    expect(time!.textContent).toContain('on LinkedIn');
  });

  it('displays the quote text and attribution', () => {
    const quote = { text: 'Stay gold.', attr: 'Ponyboy' };
    const el = render({ quote });
    expect(el.textContent).toContain('“Stay gold.”');
    expect(el.textContent).toContain('Ponyboy');
  });

  it('renders a "Next page" button with the correct data attribute', () => {
    const el = render();
    const btn = el.querySelector('[data-gf-gate-action="continue"]') as HTMLButtonElement;
    expect(btn).not.toBeNull();
    expect(btn.textContent).toBe('Next page');
  });

  it('renders an "I\'m done" button with the correct data attribute', () => {
    const el = render();
    const btn = el.querySelector('[data-gf-gate-action="done"]') as HTMLButtonElement;
    expect(btn).not.toBeNull();
    expect(btn.textContent).toBe("I'm done");
  });

  it('renders the loading bar element', () => {
    const el = render();
    const loader = el.querySelector('[data-gf-loader]');
    expect(loader).not.toBeNull();
  });

  it('does not attach any event listeners (pure render)', () => {
    const el = render();
    const continueBtn = el.querySelector('[data-gf-gate-action="continue"]') as HTMLButtonElement;
    continueBtn.click();
    // No error thrown, no side effects — controller wires events
  });
});
