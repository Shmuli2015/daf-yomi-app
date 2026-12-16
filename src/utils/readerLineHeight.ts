export type ReaderLineHeight = 'compact' | 'normal' | 'relaxed';

export const READER_LINE_HEIGHT_DEFAULT: ReaderLineHeight = 'normal';

export const READER_LINE_HEIGHT_MULTIPLIER: Record<ReaderLineHeight, number> = {
  compact: 1.45,
  normal: 1.65,
  relaxed: 1.9,
};

export const READER_LINE_HEIGHT_OPTIONS: ReadonlyArray<{
  id: ReaderLineHeight;
  label: string;
}> = [
  { id: 'compact', label: 'צפוף' },
  { id: 'normal', label: 'רגיל' },
  { id: 'relaxed', label: 'מרווח' },
];

export function normalizeReaderLineHeight(value: unknown): ReaderLineHeight {
  if (value === 'compact' || value === 'normal' || value === 'relaxed') {
    return value;
  }
  return READER_LINE_HEIGHT_DEFAULT;
}

export function getReaderLineHeightPx(
  fontSize: number,
  lineHeight: ReaderLineHeight = READER_LINE_HEIGHT_DEFAULT,
  scaleOffset = 0,
): number {
  const multiplier = READER_LINE_HEIGHT_MULTIPLIER[lineHeight] + scaleOffset;
  return Math.round(fontSize * multiplier);
}
