import {
  getReaderLineHeightPx,
  normalizeReaderLineHeight,
  READER_LINE_HEIGHT_DEFAULT,
} from '../readerLineHeight';

describe('readerLineHeight', () => {
  it('normalizes valid values and falls back to normal for invalid values', () => {
    expect(normalizeReaderLineHeight('compact')).toBe('compact');
    expect(normalizeReaderLineHeight('normal')).toBe('normal');
    expect(normalizeReaderLineHeight('relaxed')).toBe('relaxed');
    expect(normalizeReaderLineHeight('wide')).toBe(READER_LINE_HEIGHT_DEFAULT);
    expect(normalizeReaderLineHeight(null)).toBe(READER_LINE_HEIGHT_DEFAULT);
    expect(normalizeReaderLineHeight(undefined)).toBe(READER_LINE_HEIGHT_DEFAULT);
  });

  it('computes rounded line height pixels from fontSize and preset', () => {
    expect(getReaderLineHeightPx(20, 'compact')).toBe(29);
    expect(getReaderLineHeightPx(20, 'normal')).toBe(33);
    expect(getReaderLineHeightPx(20, 'relaxed')).toBe(38);
    expect(getReaderLineHeightPx(20, 'normal', 0.05)).toBe(34);
  });
});
