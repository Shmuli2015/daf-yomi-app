const MAX_FONT_SIZE = 64;
const MIN_FONT_SIZE = 34;
const SHORT_TEXT_LENGTH = 40;
const LONG_TEXT_LENGTH = 260;
const LINE_HEIGHT_RATIO = 1.45;

export interface QuoteTextMetrics {
  fontSize: number;
  lineHeight: number;
}

export function getQuoteTextMetrics(textLength: number): QuoteTextMetrics {
  const clamped = Math.min(Math.max(textLength, SHORT_TEXT_LENGTH), LONG_TEXT_LENGTH);
  const progress = (clamped - SHORT_TEXT_LENGTH) / (LONG_TEXT_LENGTH - SHORT_TEXT_LENGTH);
  const fontSize = Math.round(MAX_FONT_SIZE - progress * (MAX_FONT_SIZE - MIN_FONT_SIZE));
  return { fontSize, lineHeight: Math.round(fontSize * LINE_HEIGHT_RATIO) };
}
