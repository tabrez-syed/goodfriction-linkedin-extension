import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LINKEDIN_AUTOPLAY_URL,
  LINKEDIN_FEED_URL,
  initializeOnboardingWizard
} from '~/entrypoints/onboarding/main';

const STORAGE_KEY = 'onboardingCompleted';

function buildDOM(): void {
  document.body.innerHTML = `
    <main class="onboarding-shell">
      <section class="welcome-card">
        <p class="eyebrow">Good Friction · Installed</p>
        <h1 id="welcome-title">We put the pause back.</h1>
        <p class="lede">Lede copy.</p>
        <p class="reassure">Reassurance copy.</p>
        <div class="cta-row">
          <button id="welcome-open" type="button">Open LinkedIn</button>
        </div>
        <aside class="tip">
          <p class="tip-body">
            <a id="welcome-autoplay" href="${LINKEDIN_AUTOPLAY_URL}" target="_blank" rel="noopener noreferrer">open the setting</a>
          </p>
        </aside>
      </section>
    </main>
  `;
}

function fakeStorage(initial: Record<string, unknown> = {}) {
  const store: Record<string, unknown> = { ...initial };
  return {
    get(keys: string | string[]) {
      const list = Array.isArray(keys) ? keys : [keys];
      const out: Record<string, unknown> = {};
      for (const k of list) {
        if (k in store) out[k] = store[k];
      }
      return Promise.resolve(out);
    },
    set(items: Record<string, unknown>) {
      Object.assign(store, items);
      return Promise.resolve();
    },
    _store: store
  };
}

describe('onboarding welcome screen', () => {
  beforeEach(() => {
    buildDOM();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('exposes the LinkedIn feed and autoplay URLs', () => {
    expect(LINKEDIN_FEED_URL).toBe('https://www.linkedin.com/feed/');
    expect(LINKEDIN_AUTOPLAY_URL).toBe('https://www.linkedin.com/mypreferences/d/autoplay-videos');
  });

  it('renders without throwing when not completed', async () => {
    const storage = fakeStorage();
    await expect(
      initializeOnboardingWizard({ storage, navigate: () => {} })
    ).resolves.toBeUndefined();
  });

  it('persists completion and navigates to LinkedIn when the primary CTA is clicked', async () => {
    const storage = fakeStorage();
    const navigate = vi.fn();
    await initializeOnboardingWizard({ storage, navigate });

    (document.getElementById('welcome-open') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 0));

    expect(storage._store[STORAGE_KEY]).toBe(true);
    expect(navigate).toHaveBeenCalledWith(LINKEDIN_FEED_URL);
  });

  it('marks onboarding complete when the autoplay tip is clicked', async () => {
    const storage = fakeStorage();
    await initializeOnboardingWizard({ storage, navigate: () => {} });

    const link = document.getElementById('welcome-autoplay') as HTMLAnchorElement;
    // Prevent jsdom from actually navigating on the anchor click.
    link.addEventListener('click', (e) => e.preventDefault());
    link.click();
    await new Promise((r) => setTimeout(r, 0));

    expect(storage._store[STORAGE_KEY]).toBe(true);
  });

  it('skips the screen and navigates immediately when already completed', async () => {
    const storage = fakeStorage({ [STORAGE_KEY]: true });
    const navigate = vi.fn();
    await initializeOnboardingWizard({ storage, navigate });

    expect(navigate).toHaveBeenCalledWith(LINKEDIN_FEED_URL);
  });

  it('honors review=1 and renders even when completed', async () => {
    const storage = fakeStorage({ [STORAGE_KEY]: true });
    const navigate = vi.fn();
    await initializeOnboardingWizard({ storage, navigate, reviewMode: true });

    expect(navigate).not.toHaveBeenCalled();
    // The CTA should still be wired up
    (document.getElementById('welcome-open') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 0));
    expect(navigate).toHaveBeenCalledWith(LINKEDIN_FEED_URL);
  });
});
