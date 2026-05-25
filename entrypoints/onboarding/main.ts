import { initializeBackgroundSystem } from '~/entrypoints/shared/background-system';
import './style.css';

export const LINKEDIN_AUTOPLAY_URL = 'https://www.linkedin.com/mypreferences/d/autoplay-videos';
export const LINKEDIN_FEED_URL = 'https://www.linkedin.com/feed/';

const STORAGE_KEY = 'onboardingCompleted';

type StorageLike = {
  get(keys: string | string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
};

type InitializeOptions = {
  storage?: StorageLike;
  navigate?: (url: string) => void;
  reviewMode?: boolean;
};

function getRequiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id) as T | null;
  if (!element) {
    throw new Error(`[GoodFriction] Missing onboarding element: ${id}`);
  }
  return element;
}

function defaultStorage(): StorageLike {
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    return chrome.storage.local;
  }
  const memory: Record<string, unknown> = {};
  return {
    async get(keys) {
      const list = Array.isArray(keys) ? keys : [keys];
      const out: Record<string, unknown> = {};
      for (const k of list) {
        if (k in memory) out[k] = memory[k];
      }
      return out;
    },
    async set(items) {
      Object.assign(memory, items);
    }
  };
}

function defaultNavigate(url: string) {
  window.location.href = url;
}

function isCompleted(value: unknown): boolean {
  return value === true || value === 1 || value === '1' || value === 'true';
}

export async function initializeOnboardingWizard(options: InitializeOptions = {}): Promise<void> {
  initializeBackgroundSystem();

  const storage = options.storage ?? defaultStorage();
  const navigate = options.navigate ?? defaultNavigate;
  const reviewMode =
    options.reviewMode ??
    (typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('review') === '1');

  const stored = await storage.get(STORAGE_KEY);
  if (!reviewMode && isCompleted(stored[STORAGE_KEY])) {
    navigate(LINKEDIN_FEED_URL);
    return;
  }

  const openButton = getRequiredElement<HTMLButtonElement>('welcome-open');

  openButton.addEventListener('click', async () => {
    await storage.set({ [STORAGE_KEY]: true });
    navigate(LINKEDIN_FEED_URL);
  });

  // Mark complete the moment they click the autoplay tip too — they're committed.
  const autoplayLink = document.getElementById('welcome-autoplay') as HTMLAnchorElement | null;
  autoplayLink?.addEventListener('click', () => {
    void storage.set({ [STORAGE_KEY]: true });
  });
}

if (typeof import.meta !== 'undefined' && (import.meta as { env?: { MODE?: string } }).env?.MODE !== 'test') {
  initializeOnboardingWizard().catch((error) => {
    console.error('[GoodFriction] Failed to initialize onboarding wizard:', error);
  });
}
