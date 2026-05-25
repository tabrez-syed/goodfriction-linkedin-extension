# Contributing to Good Friction

Thanks for your interest in contributing.

## Setup

```bash
npm install
npm run dev        # WXT dev server, launches a Chrome profile with the extension side-loaded
npm test           # Vitest run
npm run build      # Production build → .output/chrome-mv3/
```

Manual verification loop: open `linkedin.com/feed`, confirm the timer appears, scroll to the end of the feed, confirm the pause-gate prompt fires.

## Project Shape

```
entrypoints/
  linkedin-timer.content/   # content script injected on linkedin.com/*
    index.ts                # wires up timer + pause-gate on the feed
    style.css               # timer widget styles
  onboarding/               # one-screen onboarding on install
  shared/
    theme.css               # design tokens shared across chrome UI
  background.ts             # minimal service worker

components/
  Stopwatch.ts              # pure session timer logic

lib/
  pause-gate-controller.ts  # end-of-page prompt controller
  pause-gate-copy.ts        # prompt copy strings
  observe-target.ts         # mutation observer helper
  scroll-tracker.ts         # scroll/visibility heuristics
  utils.ts                  # small shared helpers
  message-types.ts          # chrome.runtime contract
```

Settings persist via `chrome.storage.local` only — no IndexedDB, no Dexie, no metrics pipeline.

## Making Changes

- Fork the repo and create a branch from `main`. Naming: `feat/<slug>`, `fix/<slug>`, `chore/<slug>`.
- Tests are required. Every module has a sibling `*.test.ts`. DOM-dependent tests use Vitest's `jsdom` environment.
- `npm test` must pass before opening a PR.
- `scripts/dev/ship-pr.sh` opens a PR with CI gating; `scripts/dev/arm-pr.sh` enables auto-merge once ready. Two-step because GitHub disables auto-merge on any push to the PR head.

## Commit Messages

Conventional commit prefixes:

- `feat:` — new feature
- `fix:` — bug fix
- `chore:` — maintenance, dependencies, tooling
- `docs:` — documentation only
- `test:` — tests only

## Code Style

- TypeScript throughout, strict mode.
- Tests colocated as `*.test.ts` next to the module under test.
- No new dependencies without a clear reason — the product is small by design.
- If a feature suggests itself, the default answer is "no." If it survives that, it probably wants to be its own product.
- If LinkedIn already has a setting for something (autoplay, for example), link to it rather than reimplement it.

## Reporting Issues

Open an issue on this repo. Include:

- What you expected
- What happened instead
- Chrome version and OS
- The LinkedIn page or flow where it surfaced
