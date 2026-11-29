const NIKUD_RE = /[\u0591-\u05C7]/g;
const HEBREW_WORD_RE = /[\u05D0-\u05EA][\u05D0-\u05EA\u0591-\u05C7\u05F3\u05F4']*/g;
const MIN_MATCH_WORDS = 3;
export const GEMARA_SEGMENT_BOUNDARY = '§';
const DEFAULT_SEGMENT_WINDOW = 1;

type WordSpan = {
  start: number;
  end: number;
  norm: string;
};

export function normalizeHebrewMatchToken(raw: string): string {
  if (!raw) return '';
  const stripped = raw.replace(NIKUD_RE, '').replace(/[^\u05D0-\u05EA\u05F3\u05F4']/g, '');
  if (/^ר[\u05F3\u05F4']$/.test(stripped)) {
    return 'רבי';
  }
  return stripped.replace(/[\u05F3\u05F4']/g, '');
}

function tokenizeHebrewWords(text: string): WordSpan[] {
  const spans: WordSpan[] = [];
  HEBREW_WORD_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = HEBREW_WORD_RE.exec(text))) {
    const norm = normalizeHebrewMatchToken(match[0]);
    if (!norm) continue;
    spans.push({
      start: match.index,
      end: match.index + match[0].length,
      norm,
    });
  }
  return spans;
}

function protectedRanges(text: string): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  for (const pattern of [/\[[^\]]*\]/g, /\([^)]*\)/g]) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text))) {
      ranges.push([match.index, match.index + match[0].length]);
    }
  }
  return ranges;
}

function isProtected(index: number, ranges: ReadonlyArray<[number, number]>): boolean {
  return ranges.some(([start, end]) => index >= start && index < end);
}

function hasProtectedGapBetween(
  leftEnd: number,
  rightStart: number,
  ranges: ReadonlyArray<[number, number]>,
): boolean {
  return ranges.some(([start, end]) => start >= leftEnd && end <= rightStart);
}

function splitIntoContiguousRuns(
  words: WordSpan[],
  protectedZones: ReadonlyArray<[number, number]>,
): WordSpan[][] {
  if (words.length === 0) return [];

  const runs: WordSpan[][] = [];
  let current: WordSpan[] = [words[0]];
  for (let i = 1; i < words.length; i += 1) {
    if (hasProtectedGapBetween(words[i - 1].end, words[i].start, protectedZones)) {
      runs.push(current);
      current = [words[i]];
      continue;
    }
    current.push(words[i]);
  }
  runs.push(current);
  return runs;
}

export function gemaraTextsAroundSegment(
  gemaraTexts: ReadonlyArray<string>,
  segmentIndex: number,
  window = DEFAULT_SEGMENT_WINDOW,
): string[] {
  if (gemaraTexts.length === 0) return [];
  const start = Math.max(0, segmentIndex - window);
  const end = Math.min(gemaraTexts.length, segmentIndex + window + 1);
  return gemaraTexts.slice(start, end);
}

export function buildGemaraMatchCorpus(gemaraTexts: ReadonlyArray<string>): string {
  const segments: string[] = [];
  for (const text of gemaraTexts) {
    if (!text) continue;
    const words: string[] = [];
    for (const span of tokenizeHebrewWords(text)) {
      words.push(span.norm);
    }
    if (words.length > 0) {
      segments.push(words.join(' '));
    }
  }
  if (segments.length === 0) return '';
  return ` ${segments.join(` ${GEMARA_SEGMENT_BOUNDARY} `)} `;
}

function findMatchRangesInRun(words: WordSpan[], corpus: string): Array<[number, number]> {
  if (words.length < MIN_MATCH_WORDS) return [];

  const ranges: Array<[number, number]> = [];
  let index = 0;
  while (index < words.length) {
    let matchedLength = 0;
    const maxLength = words.length - index;
    for (let length = maxLength; length >= MIN_MATCH_WORDS; length -= 1) {
      const phrase = words
        .slice(index, index + length)
        .map((word) => word.norm)
        .join(' ');
      if (corpus.includes(` ${phrase} `)) {
        matchedLength = length;
        break;
      }
    }

    if (matchedLength > 0) {
      const start = words[index].start;
      const end = words[index + matchedLength - 1].end;
      ranges.push([start, end]);
      index += matchedLength;
      continue;
    }

    index += 1;
  }

  return ranges;
}

function findMatchRanges(text: string, corpus: string): Array<[number, number]> {
  if (!text || !corpus) return [];

  const protectedZones = protectedRanges(text);
  const words = tokenizeHebrewWords(text).filter((word) => !isProtected(word.start, protectedZones));
  if (words.length < MIN_MATCH_WORDS) return [];

  const ranges: Array<[number, number]> = [];
  for (const run of splitIntoContiguousRuns(words, protectedZones)) {
    ranges.push(...findMatchRangesInRun(run, corpus));
  }
  return ranges;
}

function emphasizePlainAgainstGemara(text: string, corpus: string): string {
  const ranges = findMatchRanges(text, corpus);
  if (ranges.length === 0) return text;

  let result = text;
  for (let i = ranges.length - 1; i >= 0; i -= 1) {
    const [start, end] = ranges[i];
    const slice = result.slice(start, end);
    if (slice.startsWith('**') && slice.endsWith('**')) continue;
    result = `${result.slice(0, start)}**${slice}**${result.slice(end)}`;
  }
  return result;
}

export function emphasizeSteinsaltzFromGemara(
  steinsaltzText: string,
  gemaraTexts: ReadonlyArray<string>,
): string {
  if (!steinsaltzText || gemaraTexts.length === 0) return steinsaltzText || '';

  const corpus = buildGemaraMatchCorpus(gemaraTexts);
  if (!corpus.trim()) return steinsaltzText;

  return steinsaltzText
    .split(/(\*\*[\s\S]+?\*\*)/g)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return part;
      }
      return emphasizePlainAgainstGemara(part, corpus);
    })
    .join('');
}
