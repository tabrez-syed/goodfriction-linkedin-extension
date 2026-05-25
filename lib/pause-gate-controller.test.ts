// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PauseGateController } from '~/lib/pause-gate-controller';

describe('PauseGateController', () => {
  let controller: PauseGateController;
  let feedContainer: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    document.documentElement.classList.remove('gf-pause-gate-lock');

    feedContainer = document.createElement('div');
    feedContainer.setAttribute('data-feed', 'true');
    document.body.appendChild(feedContainer);

    controller = new PauseGateController();
  });

  afterEach(() => {
    controller.cleanup();
    vi.useRealTimers();
  });

  it('shows a fixed overlay with the page break content', () => {
    const shown = controller.show({
      pageCount: 2,
      elapsedMs: 7 * 60_000,
      container: feedContainer,
    });

    expect(shown).toBe(true);
    const overlay = document.querySelector<HTMLElement>('[data-gf-pause-gate="true"]');
    expect(overlay).not.toBeNull();
    expect(overlay!.style.position).toBe('fixed');

    const pageBreak = overlay!.querySelector('[data-gf-page-break="true"]');
    expect(pageBreak).not.toBeNull();
    expect(pageBreak!.textContent).toContain('7 minutes');
  });

  it('displays pagination with current page marked', () => {
    controller.show({
      pageCount: 3,
      elapsedMs: 10 * 60_000,
      container: feedContainer,
    });

    const overlay = document.querySelector('[data-gf-pause-gate="true"]')!;
    const current = overlay.querySelector('[data-gf-page-state="current"]');
    expect(current).not.toBeNull();
    expect(current!.textContent).toBe('3');
  });

  it('refuses to mount a second gate while one is already active', () => {
    expect(controller.show({ pageCount: 1, elapsedMs: 60_000, container: feedContainer })).toBe(true);
    expect(controller.show({ pageCount: 2, elapsedMs: 120_000, container: feedContainer })).toBe(false);
  });

  it('locks page scroll while active', () => {
    controller.show({ pageCount: 1, elapsedMs: 60_000, container: feedContainer });

    const wheelEvent = new WheelEvent('wheel', { cancelable: true });
    window.dispatchEvent(wheelEvent);
    expect(wheelEvent.defaultPrevented).toBe(true);
  });

  it('continue click triggers load delay, injects landmark, then calls onContinue', () => {
    const onContinue = vi.fn();
    controller.show({
      pageCount: 2,
      elapsedMs: 3 * 60_000,
      container: feedContainer,
      onContinue,
    });

    const continueBtn = document.querySelector<HTMLButtonElement>('[data-gf-gate-action="continue"]')!;
    continueBtn.click();

    // Callback not called immediately — load delay in progress
    expect(onContinue).not.toHaveBeenCalled();

    vi.advanceTimersByTime(2000);
    expect(onContinue).toHaveBeenCalledTimes(1);

    // Overlay removed
    expect(document.querySelector('[data-gf-pause-gate="true"]')).toBeNull();

    // Landmark injected into feed container
    const landmark = feedContainer.querySelector('[data-gf-page-break="true"]');
    expect(landmark).not.toBeNull();
    expect(landmark!.textContent).toContain('3 minutes');

    // Scroll released
    const wheelAfter = new WheelEvent('wheel', { cancelable: true });
    window.dispatchEvent(wheelAfter);
    expect(wheelAfter.defaultPrevented).toBe(false);
  });

  it('landmark has no interactive buttons', () => {
    controller.show({
      pageCount: 2,
      elapsedMs: 3 * 60_000,
      container: feedContainer,
    });

    document.querySelector<HTMLButtonElement>('[data-gf-gate-action="continue"]')!.click();
    vi.advanceTimersByTime(2000);

    const landmark = feedContainer.querySelector('[data-gf-page-break="true"]')!;
    expect(landmark.querySelectorAll('button').length).toBe(0);
    expect(landmark.querySelector('[data-gf-loader]')).toBeNull();
  });

  it('done click injects landmark and calls onDoneForNow', () => {
    const onDoneForNow = vi.fn();
    controller.show({
      pageCount: 1,
      elapsedMs: 60_000,
      container: feedContainer,
      onDoneForNow,
    });

    document.querySelector<HTMLButtonElement>('[data-gf-gate-action="done"]')!.click();

    expect(onDoneForNow).toHaveBeenCalledTimes(1);
    expect(controller.isActive()).toBe(false);
    expect(document.querySelector('[data-gf-pause-gate="true"]')).toBeNull();

    // Landmark in feed
    expect(feedContainer.querySelector('[data-gf-page-break="true"]')).not.toBeNull();
  });

  it('cleanup removes the overlay and restores scrolling', () => {
    controller.show({ pageCount: 1, elapsedMs: 60_000, container: feedContainer });
    expect(controller.isActive()).toBe(true);

    controller.cleanup();

    expect(controller.isActive()).toBe(false);
    expect(document.querySelector('[data-gf-pause-gate="true"]')).toBeNull();

    const wheelAfter = new WheelEvent('wheel', { cancelable: true });
    window.dispatchEvent(wheelAfter);
    expect(wheelAfter.defaultPrevented).toBe(false);
  });

  it('lets the user type in editable fields without intercepting keys', () => {
    controller.show({ pageCount: 1, elapsedMs: 60_000, container: feedContainer });

    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    const keyEvent = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    Object.defineProperty(keyEvent, 'target', { value: input });
    window.dispatchEvent(keyEvent);

    expect(keyEvent.defaultPrevented).toBe(false);
  });
});
