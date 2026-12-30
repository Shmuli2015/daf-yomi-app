import { formatShasPercent } from '../shasPercent';

describe('formatShasPercent', () => {
  it('returns 0 when nothing is learned', () => {
    expect(formatShasPercent(0, 2711)).toBe('0');
  });

  it('keeps two decimals when one daf would otherwise round to 0.0', () => {
    expect(formatShasPercent(1, 2711)).toBe('0.04');
  });

  it('uses one decimal under one percent', () => {
    expect(formatShasPercent(3, 2711)).toBe('0.1');
  });

  it('rounds larger percentages to a whole number', () => {
    expect(formatShasPercent(63, 2711)).toBe('2');
  });
});
