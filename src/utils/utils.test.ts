import { describe, expect, it } from 'vitest';
import { formatMoney, localDateString } from './index';

describe('utils', () => {
  it('formats money with two decimals', () => {
    expect(formatMoney(40.5)).toBe('$40.50');
    expect(formatMoney(85)).toBe('$85.00');
  });

  it('uses the local calendar date, not the UTC one', () => {
    // 8 PM on 15 Dec in the local zone is already 16 Dec in UTC for any zone west of UTC-4.
    expect(localDateString(new Date(2026, 11, 15, 20, 0, 0))).toBe('2026-12-15');
    expect(localDateString(new Date(2026, 0, 5, 0, 30, 0))).toBe('2026-01-05');
  });
});
