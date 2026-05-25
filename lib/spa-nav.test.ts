// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { watchUrlChanges } from '~/lib/spa-nav';

describe('watchUrlChanges', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    history.replaceState(null, '', '/feed/');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('fires listener when URL changes via pushState', () => {
    const listener = vi.fn();
    const stop = watchUrlChanges(listener);

    history.pushState(null, '', '/notifications/');
    vi.advanceTimersByTime(400);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(expect.stringContaining('/notifications/'));
    stop();
  });

  it('fires listener when URL changes via replaceState', () => {
    const listener = vi.fn();
    const stop = watchUrlChanges(listener);

    history.replaceState(null, '', '/jobs/');
    vi.advanceTimersByTime(400);

    expect(listener).toHaveBeenCalledTimes(1);
    stop();
  });

  it('does not fire when URL is unchanged', () => {
    const listener = vi.fn();
    const stop = watchUrlChanges(listener);

    vi.advanceTimersByTime(1000);

    expect(listener).not.toHaveBeenCalled();
    stop();
  });

  it('stops firing after the returned disposer is called', () => {
    const listener = vi.fn();
    const stop = watchUrlChanges(listener);
    stop();

    history.pushState(null, '', '/messaging/');
    vi.advanceTimersByTime(1000);

    expect(listener).not.toHaveBeenCalled();
  });

  it('fires once per URL change, not repeatedly', () => {
    const listener = vi.fn();
    const stop = watchUrlChanges(listener);

    history.pushState(null, '', '/notifications/');
    vi.advanceTimersByTime(2000);

    expect(listener).toHaveBeenCalledTimes(1);
    stop();
  });
});
