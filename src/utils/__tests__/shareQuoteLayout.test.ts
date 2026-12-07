import { getQuoteTextMetrics } from '../shareQuoteLayout';

describe('getQuoteTextMetrics', () => {
  it('uses the largest font for short quotes', () => {
    expect(getQuoteTextMetrics(10).fontSize).toBe(64);
  });

  it('uses the smallest font for very long quotes', () => {
    expect(getQuoteTextMetrics(1000).fontSize).toBe(34);
  });

  it('shrinks the font monotonically as text grows', () => {
    let previous = Number.POSITIVE_INFINITY;
    for (let length = 0; length <= 300; length += 20) {
      const { fontSize } = getQuoteTextMetrics(length);
      expect(fontSize).toBeLessThanOrEqual(previous);
      previous = fontSize;
    }
  });

  it('keeps line height above the font size', () => {
    const { fontSize, lineHeight } = getQuoteTextMetrics(120);
    expect(lineHeight).toBeGreaterThan(fontSize);
  });
});
