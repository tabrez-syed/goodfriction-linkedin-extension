import { Stopwatch } from '~/components/Stopwatch';
import { ScrollTracker } from '~/lib/scroll-tracker';
import { PauseGateController } from '~/lib/pause-gate-controller';
import { watchUrlChanges } from '~/lib/spa-nav';
import { formatPageCount } from '~/lib/widget-display';
import './style.css';

const SCROLL_THRESHOLD_PX = 4500;
const SCROLL_THROTTLE_MS = 100;

export default defineContentScript({
  matches: ['*://*.linkedin.com/*'],
  cssInjectionMode: 'ui',

  async main(ctx) {
    const stopwatch = new Stopwatch();
    const pauseGateController = new PauseGateController();
    let scrollTracker = new ScrollTracker(SCROLL_THRESHOLD_PX);
    let pageCount = 0;
    let pagesEl: HTMLElement | null = null;

    const renderPageCount = () => {
      if (pagesEl) pagesEl.textContent = formatPageCount(pageCount);
    };

    const ui = await createShadowRootUi(ctx, {
      name: 'gf-linkedin-timer',
      position: 'overlay',
      anchor: 'body',
      onMount(container) {
        const timerDiv = document.createElement('div');
        timerDiv.className = 'timer-container';

        const timerTime = document.createElement('div');
        timerTime.className = 'timer-time';
        timerTime.textContent = stopwatch.getFormattedTime();

        const timerPages = document.createElement('div');
        timerPages.className = 'timer-pages';
        timerPages.textContent = formatPageCount(pageCount);
        pagesEl = timerPages;

        timerDiv.append(timerTime, timerPages);
        container.append(timerDiv);

        stopwatch.onTick((time) => {
          timerTime.textContent = time;
        });

        return { timerTime, timerPages };
      },
      onRemove() {
        stopwatch.stop();
        pagesEl = null;
      }
    });

    ui.mount();

    let scrollTimeout: number | null = null;
    const handleScroll = () => {
      if (scrollTimeout) return;
      scrollTimeout = window.setTimeout(() => {
        scrollTracker.handleScroll();
        scrollTimeout = null;
      }, SCROLL_THROTTLE_MS);
    };

    const getFeedContainer = (): HTMLElement =>
      document.querySelector<HTMLElement>('.scaffold-finite-scroll__content') ??
      document.querySelector<HTMLElement>('main') ??
      document.body;

    const setupScrollTracking = () => {
      scrollTracker.onThresholdReached(() => {
        if (pauseGateController.isActive()) return;
        pageCount += 1;
        renderPageCount();
        const shown = pauseGateController.show({
          pageCount,
          elapsedMs: stopwatch.getElapsedMs(),
          container: getFeedContainer(),
          onDoneForNow: () => {
            stopwatch.pause();
            chrome.runtime.sendMessage({
              type: 'CELEBRATE',
              minutes: Math.floor(stopwatch.getElapsedMs() / 60_000),
              page: pageCount,
            });
          }
        });
        if (!shown) {
          pageCount -= 1;
          renderPageCount();
        }
      });
    };

    setupScrollTracking();

    const startSession = () => {
      if (!document.hidden) {
        stopwatch.start();
        window.addEventListener('scroll', handleScroll, { passive: true });
      }
    };

    const stopScroll = () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
        scrollTimeout = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopwatch.pause();
        stopScroll();
        pauseGateController.cleanup();
      } else {
        stopwatch.resume();
        window.addEventListener('scroll', handleScroll, { passive: true });
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    const stopNavWatch = watchUrlChanges(() => {
      pauseGateController.cleanup();
    });

    startSession();

    ctx.onInvalidated(() => {
      stopwatch.stop();
      stopScroll();
      pauseGateController.cleanup();
      scrollTracker.clearCallbacks();
      stopNavWatch();
      document.removeEventListener('visibilitychange', handleVisibility);
    });
  }
});
