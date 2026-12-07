import {
  buildRawFootnoteToken,
  chavrutaFootnoteLabel,
  cleanChavrutaText,
  compareDraftFootnotes,
  RAW_FOOTNOTE_TOKEN_PATTERN,
} from './textCleaning';
import type { DraftFootnote, DraftParagraph, ParsedSection } from './types';

const MARKER_PATTERN =
  /<nobr>\s*<b\b[^>]*>(?:&nbsp;|\s)*(\d+)([\u05D0-\u05EA]?)(\.?)(?:&nbsp;|\s)*<\/b>\s*<\/nobr>/gi;

const PLAIN_LETTERED_REF_PATTERN =
  /<small>\(\)<\/small>\s*(\d+)([\u05D0-\u05EA])|(\d+)([\u05D0-\u05EA])\s*<small>\(\)<\/small>/gi;

const PLAIN_LETTERED_DEF_PATTERN = /(\d+)([\u05D0-\u05EA])\./g;

interface StyledSpan {
  kind: 'body' | 'note';
  inner: string;
}

interface FootnoteMarker {
  n: number;
  suffix: string;
  start: number;
  end: number;
}

function classifySpan(attributes: string): 'body' | 'note' | null {
  const normalized = attributes.replace(/\s+/g, ' ').toLowerCase();
  const fontSizeMatch = normalized.match(/font-size:\s*(\d+(?:\.\d+)?)px/);
  const fontSize = fontSizeMatch ? Number(fontSizeMatch[1]) : null;
  const isBlue =
    /rgb\(\s*51\s*,\s*119\s*,\s*204\s*\)/.test(normalized) ||
    /#3377cc/.test(normalized) ||
    /#3366cc/.test(normalized);

  if (isBlue && (fontSize == null || fontSize <= 15)) {
    return 'note';
  }
  if (fontSize != null && fontSize >= 16) {
    return 'body';
  }
  return null;
}

function findSpanClose(html: string, startIndex: number): number {
  const tagPattern = /<\/?span\b[^>]*>/gi;
  tagPattern.lastIndex = startIndex;

  let depth = 1;
  let match: RegExpExecArray | null;

  while ((match = tagPattern.exec(html)) !== null) {
    if (match[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) return match.index;
    } else {
      depth += 1;
    }
  }
  return -1;
}

function extractStyledSpans(html: string): StyledSpan[] {
  const spans: StyledSpan[] = [];
  const openPattern = /<span\b([^>]*)>/gi;
  let match: RegExpExecArray | null;

  while ((match = openPattern.exec(html)) !== null) {
    const kind = classifySpan(match[1] ?? '');
    if (!kind) continue;

    const innerStart = match.index + match[0].length;
    const innerEnd = findSpanClose(html, innerStart);
    if (innerEnd === -1) continue;

    spans.push({ kind, inner: html.slice(innerStart, innerEnd) });
    openPattern.lastIndex = innerEnd;
  }

  return spans;
}

function collectFootnoteLabelsFromText(text: string): string[] {
  const labels: string[] = [];
  const pattern = new RegExp(
    RAW_FOOTNOTE_TOKEN_PATTERN.source,
    RAW_FOOTNOTE_TOKEN_PATTERN.flags,
  );
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    const label = match[1];
    if (label && !labels.includes(label)) labels.push(label);
  }

  return labels;
}

function splitLetterSubjectParagraphs(text: string): string[] {
  const chunks: string[] = [];
  const pattern =
    /\.(\s*(?:\[\[fn:\d+[\u05D0-\u05EA]?\]\]\s*)*)(?=[\u05D0-\u05EA]\.\s)/g;
  let lastEnd = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    const cutEnd = match.index + 1 + match[1].length;
    const piece = text.slice(lastEnd, cutEnd).trim();
    if (piece) chunks.push(piece);
    lastEnd = cutEnd;
  }

  const tail = text.slice(lastEnd).trim();
  if (tail) chunks.push(tail);
  return chunks;
}

function parseBodyParagraphs(inner: string): DraftParagraph[] {
  const markerPattern = new RegExp(MARKER_PATTERN.source, MARKER_PATTERN.flags);

  const withNobr = inner.replace(
    markerPattern,
    (full, digits: string, suffix: string, dot: string) => {
      if (dot) return full;
      const parsed = Number(digits);
      if (!Number.isFinite(parsed) || parsed <= 0) return ' ';
      return buildRawFootnoteToken(parsed, suffix ?? '');
    },
  );

  const plainPattern = new RegExp(
    PLAIN_LETTERED_REF_PATTERN.source,
    PLAIN_LETTERED_REF_PATTERN.flags,
  );
  const withTokens = withNobr.replace(
    plainPattern,
    (
      _full,
      beforeDigits: string,
      beforeSuffix: string,
      afterDigits: string,
      afterSuffix: string,
    ) => {
      const parsed = Number(beforeDigits || afterDigits);
      const suffix = beforeSuffix || afterSuffix || '';
      if (!Number.isFinite(parsed) || parsed <= 0 || !suffix) return ' ';
      return buildRawFootnoteToken(parsed, suffix);
    },
  );

  const text = cleanChavrutaText(withTokens);
  if (!text) return [];

  return splitLetterSubjectParagraphs(text).map((part) => ({
    text: part,
    footnoteLabels: collectFootnoteLabelsFromText(part),
  }));
}

function markerOverlaps(
  start: number,
  end: number,
  markers: FootnoteMarker[],
): boolean {
  return markers.some((marker) => start < marker.end && end > marker.start);
}

function collectNobrDefinitionMarkers(inner: string): FootnoteMarker[] {
  const markers: FootnoteMarker[] = [];
  const pattern = new RegExp(MARKER_PATTERN.source, MARKER_PATTERN.flags);
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(inner)) !== null) {
    if (!match[3]) continue;
    const parsed = Number(match[1]);
    if (!Number.isFinite(parsed) || parsed <= 0) continue;
    markers.push({
      n: parsed,
      suffix: match[2] ?? '',
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return markers;
}

function collectPlainLetteredDefinitions(
  inner: string,
  occupied: FootnoteMarker[],
): FootnoteMarker[] {
  const markers: FootnoteMarker[] = [];
  const pattern = new RegExp(
    PLAIN_LETTERED_DEF_PATTERN.source,
    PLAIN_LETTERED_DEF_PATTERN.flags,
  );
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(inner)) !== null) {
    const start = match.index;
    const end = match.index + match[0].length;
    if (markerOverlaps(start, end, occupied)) continue;
    const parsed = Number(match[1]);
    if (!Number.isFinite(parsed) || parsed <= 0) continue;
    markers.push({ n: parsed, suffix: match[2] ?? '', start, end });
  }

  return markers;
}

function parseFootnoteSpan(inner: string): DraftFootnote[] {
  const nobrMarkers = collectNobrDefinitionMarkers(inner);
  const markers = [
    ...nobrMarkers,
    ...collectPlainLetteredDefinitions(inner, nobrMarkers),
  ].sort((a, b) => a.start - b.start);

  return markers
    .map((marker, index) => {
      const sliceEnd =
        index + 1 < markers.length ? markers[index + 1].start : inner.length;
      return {
        n: marker.n,
        suffix: marker.suffix,
        text: cleanChavrutaText(inner.slice(marker.end, sliceEnd)),
      };
    })
    .filter((footnote) => footnote.text.length > 0);
}

export function parseAmudSection(section: string): ParsedSection {
  const paragraphs: DraftParagraph[] = [];
  const footnotes: DraftFootnote[] = [];
  const seenFootnotes = new Set<string>();

  for (const span of extractStyledSpans(section)) {
    if (span.kind === 'body') {
      paragraphs.push(...parseBodyParagraphs(span.inner));
      continue;
    }

    for (const footnote of parseFootnoteSpan(span.inner)) {
      const label = chavrutaFootnoteLabel(footnote);
      if (seenFootnotes.has(label)) continue;
      seenFootnotes.add(label);
      footnotes.push(footnote);
    }
  }

  footnotes.sort(compareDraftFootnotes);
  return {
    blocks: paragraphs.map((paragraph) => ({ kind: 'paragraph', ...paragraph })),
    footnotes,
  };
}
