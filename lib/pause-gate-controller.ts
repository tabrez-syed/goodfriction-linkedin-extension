import { formatHumanTime, getQuote, buildPaginationRange } from '~/lib/pause-gate-copy';
import { renderPageBreak } from '~/lib/pause-gate-renderer';

const SCROLL_BLOCK_KEYS = new Set([
  'ArrowDown',
  'ArrowUp',
  'PageDown',
  'PageUp',
  'Home',
  'End',
  ' ',
  'Spacebar'
]);

const LOAD_DELAY_MS = 1600;

type ShowOptions = {
  pageCount: number;
  elapsedMs: number;
  container: HTMLElement;
  onContinue?: () => void;
  onDoneForNow?: () => void;
};

export class PauseGateController {
  private active = false;
  private overlay: HTMLElement | null = null;
  private wheelHandler: ((event: WheelEvent) => void) | null = null;
  private touchMoveHandler: ((event: TouchEvent) => void) | null = null;
  private keyDownHandler: ((event: KeyboardEvent) => void) | null = null;
  private loadTimer: ReturnType<typeof setTimeout> | null = null;

  show(options: ShowOptions): boolean {
    if (this.active) {
      return false;
    }

    const humanTime = formatHumanTime(options.elapsedMs);
    const quote = getQuote(options.pageCount - 1);
    const paginationRange = buildPaginationRange(options.pageCount);

    const pageBreak = renderPageBreak({
      pageCount: options.pageCount,
      humanTime,
      quote,
      paginationRange,
    });

    // Fixed overlay — always visible, like the old design
    const overlay = document.createElement('div');
    overlay.setAttribute('data-gf-pause-gate', 'true');

    // Align to an actual feed card's position
    const feedCard = document.querySelector('.feed-shared-update-v2') as HTMLElement
      ?? document.querySelector('[data-urn]') as HTMLElement
      ?? options.container;
    const cardRect = feedCard.getBoundingClientRect();
    overlay.style.cssText = `
      position: fixed;
      left: ${cardRect.left}px;
      width: ${cardRect.width}px;
      bottom: 0;
      z-index: 2147483646;
      pointer-events: none;
    `;
    pageBreak.style.width = '100%';
    pageBreak.style.pointerEvents = 'auto';
    pageBreak.style.borderRadius = '14px 14px 0 0';
    pageBreak.style.boxShadow = '0 -4px 24px rgba(0, 0, 0, 0.12)';
    pageBreak.style.borderBottom = 'none';
    overlay.appendChild(pageBreak);

    const continueBtn = overlay.querySelector<HTMLButtonElement>('[data-gf-gate-action="continue"]');
    const doneBtn = overlay.querySelector<HTMLButtonElement>('[data-gf-gate-action="done"]');
    const loader = overlay.querySelector<HTMLElement>('[data-gf-loader]');

    continueBtn?.addEventListener('click', () => {
      this.startLoadDelay(loader, () => {
        // Inject a landmark into the feed before removing the overlay
        this.injectFeedLandmark(pageBreak, options.container);
        this.dismiss();
        options.onContinue?.();
      });
    });

    doneBtn?.addEventListener('click', () => {
      this.injectFeedLandmark(pageBreak, options.container);
      this.dismiss();
      options.onDoneForNow?.();
    });

    document.body.appendChild(overlay);
    this.overlay = overlay;
    this.active = true;
    this.enableScrollBlock();
    return true;
  }

  isActive(): boolean {
    return this.active;
  }

  cleanup(): void {
    if (this.loadTimer !== null) {
      clearTimeout(this.loadTimer);
      this.loadTimer = null;
    }
    this.dismiss();
  }

  private dismiss(): void {
    this.disableScrollBlock();
    this.overlay?.remove();
    this.overlay = null;
    this.active = false;
  }

  private injectFeedLandmark(pageBreak: HTMLElement, container: HTMLElement): void {
    const landmark = pageBreak.cloneNode(true) as HTMLElement;
    // Remove interactive buttons from the landmark — it's just a marker
    landmark.querySelectorAll('button').forEach((btn) => btn.remove());
    landmark.querySelector('[data-gf-loader]')?.remove();
    container.appendChild(landmark);
  }

  private startLoadDelay(loader: HTMLElement | null, onComplete: () => void): void {
    if (loader) {
      loader.style.opacity = '1';
      const fill = loader.querySelector<HTMLElement>('div');
      if (fill) {
        requestAnimationFrame(() => {
          fill.style.width = '100%';
        });
      }
    }

    this.loadTimer = setTimeout(() => {
      this.loadTimer = null;
      onComplete();
    }, LOAD_DELAY_MS);
  }

  private enableScrollBlock(): void {
    document.documentElement.classList.add('gf-pause-gate-lock');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    this.wheelHandler = (event) => event.preventDefault();
    this.touchMoveHandler = (event) => event.preventDefault();
    this.keyDownHandler = (event) => {
      if (!SCROLL_BLOCK_KEYS.has(event.key)) return;
      if (this.isEditableTarget(event.target)) return;
      event.preventDefault();
    };

    window.addEventListener('wheel', this.wheelHandler, { capture: true, passive: false });
    window.addEventListener('touchmove', this.touchMoveHandler, { capture: true, passive: false });
    window.addEventListener('keydown', this.keyDownHandler, true);
  }

  private disableScrollBlock(): void {
    document.documentElement.classList.remove('gf-pause-gate-lock');
    document.documentElement.style.removeProperty('overflow');
    document.body.style.removeProperty('overflow');

    if (this.wheelHandler) {
      window.removeEventListener('wheel', this.wheelHandler, true);
      this.wheelHandler = null;
    }
    if (this.touchMoveHandler) {
      window.removeEventListener('touchmove', this.touchMoveHandler, true);
      this.touchMoveHandler = null;
    }
    if (this.keyDownHandler) {
      window.removeEventListener('keydown', this.keyDownHandler, true);
      this.keyDownHandler = null;
    }
  }

  private isEditableTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName.toLowerCase();
    return target.isContentEditable || tag === 'input' || tag === 'textarea' || tag === 'select';
  }
}
