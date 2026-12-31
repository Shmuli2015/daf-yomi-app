import { stripEmDash } from './commentaryEmphasis';

export interface ReaderSegmentActionTarget {
  text: string;
  sourceLabel?: string;
  segmentIndex?: number;
}

export function cleanSegmentPlainText(rawText: string): string {
  return stripEmDash(rawText)
    .replace(/\[\[fn:[^\]]+\]\]/g, '')
    .replace(/\*\*/g, '')
    .replace(/\[\[|\]\]/g, '')
    .replace(/\{\{\d+\}\}/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

export function formatSegmentForShare(
  locationLabel: string,
  target: ReaderSegmentActionTarget,
): string {
  const cleanText = cleanSegmentPlainText(target.text);
  const header = target.sourceLabel
    ? `${locationLabel} (${target.sourceLabel}):`
    : `${locationLabel}:`;
  return cleanText ? `${header}\n${cleanText}` : header;
}

export function buildStopPointFromSegment(
  rawText: string,
  maxWords = 5,
): string {
  const cleanText = cleanSegmentPlainText(rawText);
  if (!cleanText) return '';
  const words = cleanText.split(' ').filter(Boolean);
  if (words.length <= maxWords) {
    return words.join(' ');
  }
  return `${words.slice(0, maxWords).join(' ')}...`;
}
