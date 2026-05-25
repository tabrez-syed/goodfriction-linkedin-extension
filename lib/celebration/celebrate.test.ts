import { describe, expect, it } from 'vitest';
import { pickVariant, VARIANT_KEYS, type VariantKey } from '~/lib/celebration/variants';

describe('pickVariant', () => {
  it('returns a valid variant key', () => {
    const key = pickVariant(1);
    expect(VARIANT_KEYS).toContain(key);
  });

  it('returns golden-hour on the first encounter (pageCount 1)', () => {
    expect(pickVariant(1)).toBe('golden-hour');
  });

  it('returns valid keys for higher page counts', () => {
    for (let i = 2; i <= 20; i++) {
      const key = pickVariant(i);
      expect(VARIANT_KEYS).toContain(key);
    }
  });

  it('produces variation across different page counts', () => {
    const keys = new Set<VariantKey>();
    for (let i = 1; i <= 50; i++) {
      keys.add(pickVariant(i));
    }
    expect(keys.size).toBeGreaterThan(1);
  });
});
