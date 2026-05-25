import type { PageDescriptor, Quote } from '~/lib/pause-gate-copy';

export type PageBreakOptions = {
  pageCount: number;
  humanTime: string;
  quote: Quote;
  paginationRange: PageDescriptor[];
};

export function renderPageBreak(options: PageBreakOptions): HTMLElement {
  const root = document.createElement('section');
  root.setAttribute('data-gf-page-break', 'true');
  root.style.cssText = `
    padding: 56px 40px 44px;
    text-align: center;
    background: #eef2ec;
    border-radius: 12px;
    border: 1px solid #cad5cc;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    box-sizing: border-box;
    width: min(620px, calc(100vw - 32px));
  `;

  // 1. Quote leads — the biggest element
  root.appendChild(buildQuote(options.quote));
  // 2. Context line: time + page (small, understated)
  root.appendChild(buildContextLine(options.humanTime, options.pageCount));
  // 3. Pagination row (compact)
  root.appendChild(buildPagination(options.paginationRange));
  // 4. Two equal buttons
  root.appendChild(buildActions());
  // 5. Loading bar
  root.appendChild(buildLoader());

  return root;
}

function buildQuote(quote: Quote): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'margin-bottom: 28px;';

  const text = document.createElement('div');
  text.textContent = `“${quote.text}”`;
  text.style.cssText = `
    font-family: 'Source Serif 4', Georgia, 'Times New Roman', serif;
    font-size: 1.7rem;
    line-height: 1.45;
    color: #102025;
    font-style: italic;
    font-weight: 400;
    max-width: 520px;
    margin: 0 auto 14px;
  `;
  wrapper.appendChild(text);

  const attr = document.createElement('div');
  attr.textContent = `— ${quote.attr}`;
  attr.style.cssText = `
    font-size: 0.95rem;
    color: #6d8f7d;
    letter-spacing: 0.02em;
  `;
  wrapper.appendChild(attr);

  return wrapper;
}

function buildContextLine(humanTime: string, pageCount: number): HTMLElement {
  const el = document.createElement('div');
  el.setAttribute('data-gf-time', 'true');
  el.textContent = `Page ${pageCount} · ${humanTime} on LinkedIn`;
  el.style.cssText = `
    font-size: 1rem;
    color: #4f6566;
    margin-bottom: 22px;
    letter-spacing: 0.01em;
    font-weight: 500;
  `;
  return el;
}

function buildPagination(range: PageDescriptor[]): HTMLElement {
  const row = document.createElement('div');
  row.style.cssText = `
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin-bottom: 32px;
    flex-wrap: nowrap;
  `;

  for (const pg of range) {
    const span = document.createElement('span');
    span.textContent = String(pg.page);
    span.setAttribute('data-gf-page', String(pg.page));
    span.setAttribute('data-gf-page-state', pg.state);

    let bgColor = 'transparent';
    let color = '#5a7866';
    let fontWeight = '600';
    let shadow = 'none';
    let border = '1px solid transparent';
    const size = '32px';
    const fontSize = '0.85rem';

    if (pg.state === 'current') {
      bgColor = '#173130';
      color = '#f0f7ef';
      fontWeight = '700';
      shadow = '0 2px 8px rgba(23, 49, 48, 0.25)';
    } else if (pg.state === 'visited') {
      color = '#3d5848';
      bgColor = '#dde6dc';
      border = '1px solid #c4d3c5';
    } else {
      border = '1px dashed #b9c8bc';
      color = '#7a9484';
    }

    span.style.cssText = `
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: ${size};
      height: ${size};
      border-radius: 999px;
      font-size: ${fontSize};
      font-weight: ${fontWeight};
      color: ${color};
      background: ${bgColor};
      border: ${border};
      box-shadow: ${shadow};
      flex-shrink: 0;
      box-sizing: border-box;
      opacity: ${pg.state === 'future' ? Math.max(0.5, pg.opacity) : 1};
    `;
    row.appendChild(span);
  }

  const dots = document.createElement('span');
  dots.setAttribute('data-gf-dots', 'true');
  dots.textContent = '···';
  dots.style.cssText = `
    padding: 0 6px;
    font-size: 1rem;
    letter-spacing: 3px;
    color: #8aa593;
    opacity: 0.55;
  `;
  row.appendChild(dots);

  return row;
}

function buildActions(): HTMLElement {
  const actions = document.createElement('div');
  actions.style.cssText = `
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
  `;

  const doneBtn = document.createElement('button');
  doneBtn.type = 'button';
  doneBtn.textContent = "I'm done";
  doneBtn.setAttribute('data-gf-gate-action', 'done');
  doneBtn.style.cssText = `
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 168px;
    padding: 14px 32px;
    background: #6d8f7d;
    color: #f0f7ef;
    border: none;
    border-radius: 999px;
    font-size: 1.05rem;
    font-weight: 600;
    cursor: pointer;
    letter-spacing: 0.01em;
  `;
  actions.appendChild(doneBtn);

  const continueBtn = document.createElement('button');
  continueBtn.type = 'button';
  continueBtn.textContent = 'Next page';
  continueBtn.setAttribute('data-gf-gate-action', 'continue');
  continueBtn.style.cssText = `
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 168px;
    padding: 14px 32px;
    background: transparent;
    color: #173130;
    border: 1.5px solid #173130;
    border-radius: 999px;
    font-size: 1.05rem;
    font-weight: 600;
    cursor: pointer;
    letter-spacing: 0.01em;
  `;
  actions.appendChild(continueBtn);

  return actions;
}

function buildLoader(): HTMLElement {
  const loader = document.createElement('div');
  loader.setAttribute('data-gf-loader', 'true');
  loader.style.cssText = `
    width: 180px;
    height: 3px;
    background: #cad5cc;
    border-radius: 2px;
    margin: 14px auto 0;
    overflow: hidden;
    opacity: 0;
    transition: opacity 300ms;
  `;

  const fill = document.createElement('div');
  fill.style.cssText = `
    height: 100%;
    width: 0%;
    background: #173130;
    border-radius: 2px;
    transition: width 1.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  `;
  loader.appendChild(fill);

  return loader;
}
