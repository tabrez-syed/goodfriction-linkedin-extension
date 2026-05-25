export type UrlChangeListener = (url: string) => void;

const POLL_INTERVAL_MS = 300;

// Content scripts run in an isolated world from the page, so patching
// history.pushState only sees the script's own calls — not LinkedIn's.
// Polling location.href is the reliable signal across SPA frameworks.
export function watchUrlChanges(
  listener: UrlChangeListener,
  intervalMs: number = POLL_INTERVAL_MS,
): () => void {
  let lastUrl = location.href;
  const id = setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      listener(lastUrl);
    }
  }, intervalMs);
  return () => clearInterval(id);
}
