const NIKUD_RE = /[\u0591-\u05C7]/g;
const HEBREW_WORD_RE = /[\u05D0-\u05EA][\u05D0-\u05EA\u0591-\u05C7\u05F3\u05F4']*/g;
const MIN_MATCH_WORDS = 3;
const STANDALONE_MATCH_WORDS = 7;
const GLOSS_RE = /\[[^\]]*\]|\([^)]*\)/g;
const CONNECTOR_ONLY_RE = /^[\s"'\u05F3\u05F4\u201C\u201D\-\u2013,.:;?!]*$/;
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

const CORPUS_CACHE_MAX = 48;
const corpusCache = new Map<string, string>();

export function buildGemaraMatchCorpus(gemaraTexts: ReadonlyArray<string>): string {
  const cacheKey = gemaraTexts.join('\0');
  const cached = corpusCache.get(cacheKey);
  if (cached !== undefined) return cached;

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
  const result = segments.length === 0 ? '' : ` ${segments.join(` ${GEMARA_SEGMENT_BOUNDARY} `)} `;
  corpusCache.set(cacheKey, result);
  if (corpusCache.size > CORPUS_CACHE_MAX) {
    const oldest = corpusCache.keys().next().value;
    if (oldest !== undefined) corpusCache.delete(oldest);
  }
  return result;
}

type MatchRange = {
  start: number;
  end: number;
  wordCount: number;
};

type EmphasisNeighbors = {
  boldBefore: boolean;
  boldAfter: boolean;
};

function findMatchRangesInRun(words: WordSpan[], corpus: string): MatchRange[] {
  if (words.length < MIN_MATCH_WORDS) return [];

  const ranges: MatchRange[] = [];
  let index = 0;
  const limit = words.length - MIN_MATCH_WORDS;
  while (index <= limit) {
    let phrase = `${words[index].norm} ${words[index + 1].norm} ${words[index + 2].norm}`;
    if (!corpus.includes(` ${phrase} `)) {
      index += 1;
      continue;
    }

    let matchedLength = MIN_MATCH_WORDS;
    while (index + matchedLength < words.length) {
      const nextPhrase = `${phrase} ${words[index + matchedLength].norm}`;
      if (!corpus.includes(` ${nextPhrase} `)) {
        break;
      }
      phrase = nextPhrase;
      matchedLength += 1;
    }

    const start = words[index].start;
    const end = words[index + matchedLength - 1].end;
    ranges.push({ start, end, wordCount: matchedLength });
    index += matchedLength;
  }

  return ranges;
}

function findMatchRanges(text: string, corpus: string): MatchRange[] {
  if (!text || !corpus) return [];

  const protectedZones = protectedRanges(text);
  const words = tokenizeHebrewWords(text).filter((word) => !isProtected(word.start, protectedZones));
  if (words.length < MIN_MATCH_WORDS) return [];

  const ranges: MatchRange[] = [];
  for (const run of splitIntoContiguousRuns(words, protectedZones)) {
    ranges.push(...findMatchRangesInRun(run, corpus));
  }
  return ranges;
}

function isOnlyConnectors(segment: string): boolean {
  return CONNECTOR_ONLY_RE.test(segment.replace(GLOSS_RE, ''));
}

function touchesExistingEmphasis(
  text: string,
  range: MatchRange,
  neighbors: EmphasisNeighbors,
): boolean {
  if (neighbors.boldBefore && isOnlyConnectors(text.slice(0, range.start))) return true;
  return neighbors.boldAfter && isOnlyConnectors(text.slice(range.end));
}

function shouldEmphasizeRange(
  text: string,
  range: MatchRange,
  neighbors: EmphasisNeighbors,
): boolean {
  if (range.wordCount >= STANDALONE_MATCH_WORDS) return true;
  return touchesExistingEmphasis(text, range, neighbors);
}

function emphasizePlainAgainstGemara(
  text: string,
  corpus: string,
  neighbors: EmphasisNeighbors,
): string {
  const ranges = findMatchRanges(text, corpus).filter((range) =>
    shouldEmphasizeRange(text, range, neighbors),
  );
  if (ranges.length === 0) return text;

  let result = text;
  for (let i = ranges.length - 1; i >= 0; i -= 1) {
    const { start, end } = ranges[i];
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

  const parts = steinsaltzText.split(/(\*\*[\s\S]+?\*\*)/g);
  return parts
    .map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return part;
      }
      return emphasizePlainAgainstGemara(part, corpus, {
        boldBefore: index > 0,
        boldAfter: index < parts.length - 1,
      });
    })
    .join('');
}
