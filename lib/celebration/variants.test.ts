// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { buildScene, VARIANT_KEYS } from '~/lib/celebration/variants';

const DEFAULT_OPTIONS = { elapsedMs: 7 * 60_000, pageCount: 3 };

describe('buildScene', () => {
  for (const key of VARIANT_KEYS) {
    describe(`variant: ${key}`, () => {
      it('returns an HTMLElement with the celebration data attribute', () => {
        const el = buildScene(key, DEFAULT_OPTIONS);
        expect(el).toBeInstanceOf(HTMLElement);
        expect(el.getAttribute('data-gf-celebration')).toBe(key);
      });

      it('renders session info', () => {
        const el = buildScene(key, DEFAULT_OPTIONS);
        const text = el.textContent ?? '';
        expect(text.length).toBeGreaterThan(0);
      });

      it('has fixed positioning to cover the viewport', () => {
        const el = buildScene(key, DEFAULT_OPTIONS);
        expect(el.style.position).toBe('fixed');
      });
    });
  }
});
