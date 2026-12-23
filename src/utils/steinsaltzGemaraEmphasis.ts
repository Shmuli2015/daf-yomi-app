const NIKUD_RE = /[\u0591-\u05C7]/g;
const HEBREW_WORD_RE = /[\u05D0-\u05EA][\u05D0-\u05EA\u0591-\u05C7\u05F3\u05F4']*/g;
const MIN_MATCH_WORDS = 3;
const MIN_QUOTED_MATCH_WORDS = 2;
const STANDALONE_MATCH_WORDS = 7;
const MIN_ZERO_HIT_UNBOLD_WORDS = 3;
const MIN_LOW_OVERLAP_UNBOLD_WORDS = 4;
const MIN_BOLD_OVERLAP_RATIO = 0.25;
const MIN_PAREN_OVERLAP_RATIO = 0.5;
const GLOSS_RE = /\[[^\]]*\]|\([^)]*\)/g;
const CONNECTOR_ONLY_RE = /^[\s"'\u05F3\u05F4\u201C\u201D\-\u2013,:]*$/;
const QUOTE_INTRO_RE = /,\s*["\u201C\u201D]/;
const CITATION_KEYWORD_RE = /(?:^|\s)(?:דהכתיב|דכתיב|הכתיב|כדכתיב|שנאמר|שכתיב|שכתוב)(?:\s|$)/;
const LEADING_VERSE_QUOTE_RE = /^((?:\s|\[[^\]]*\]|\([^)]*\))*["\u201C\u05F4])([^"\u201C\u201D\u05F4]+)(["\u201D\u05F4])/;
const GEMARA_QUOTE_SPAN_RE = /["\u201C\u201D\u05F4]([^"\u201C\u201D\u05F4]+)["\u201C\u201D\u05F4]/g;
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
  const withoutGloss = segment.replace(GLOSS_RE, '');
  if (QUOTE_INTRO_RE.test(withoutGloss)) return false;
  return CONNECTOR_ONLY_RE.test(withoutGloss);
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

function buildGemaraWordSet(corpus: string): Set<string> {
  const words = new Set<string>();
  for (const token of corpus.split(' ')) {
    if (token && token !== GEMARA_SEGMENT_BOUNDARY) {
      words.add(token);
    }
  }
  return words;
}

function countGemaraWordHits(
  text: string,
  wordSet: ReadonlySet<string>,
): { count: number; hits: number } {
  const words = tokenizeHebrewWords(text);
  let hits = 0;
  for (const word of words) {
    if (wordSet.has(word.norm)) {
      hits += 1;
    }
  }
  return { count: words.length, hits };
}

function shouldKeepBoldSentence(segment: string, wordSet: ReadonlySet<string>): boolean {
  const { count, hits } = countGemaraWordHits(segment, wordSet);
  if (count === 0) return false;
  if (count >= MIN_ZERO_HIT_UNBOLD_WORDS && hits === 0) return false;
  if (count >= MIN_LOW_OVERLAP_UNBOLD_WORDS && hits / count < MIN_BOLD_OVERLAP_RATIO) {
    return false;
  }
  return true;
}

function splitPreservingSentenceGaps(text: string): Array<{ text: string; isGap: boolean }> {
  const parts: Array<{ text: string; isGap: boolean }> = [];
  const boundaryRe = /([.!?]["״'׳]?)(\s+)/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = boundaryRe.exec(text))) {
    const sentenceEnd = match.index + match[1].length;
    if (sentenceEnd > cursor) {
      parts.push({ text: text.slice(cursor, sentenceEnd), isGap: false });
    }
    parts.push({ text: match[2], isGap: true });
    cursor = sentenceEnd + match[2].length;
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), isGap: false });
  }
  return parts;
}

function wrapBoldPreservingOuterSpace(segment: string): string {
  const leading = segment.match(/^\s*/)?.[0] ?? '';
  const trailing = segment.match(/\s*$/)?.[0] ?? '';
  const core = segment.slice(leading.length, segment.length - trailing.length);
  if (!core) return segment;
  return `${leading}**${core}**${trailing}`;
}

function sanitizeBoldSegment(inner: string, wordSet: ReadonlySet<string>): string {
  const rawTokens: Array<{ text: string; bold: boolean; isGap: boolean }> = [];
  const parenParts = inner.split(/(\([^)]*\))/g);

  for (const chunk of parenParts) {
    if (!chunk) continue;
    if (chunk.startsWith('(') && chunk.endsWith(')')) {
      const { count, hits } = countGemaraWordHits(chunk, wordSet);
      const keepBold = count === 0 ? false : hits / count >= MIN_PAREN_OVERLAP_RATIO;
      rawTokens.push({ text: chunk, bold: keepBold, isGap: false });
      continue;
    }

    for (const part of splitPreservingSentenceGaps(chunk)) {
      if (part.isGap) {
        rawTokens.push({ text: part.text, bold: false, isGap: true });
      } else {
        rawTokens.push({
          text: part.text,
          bold: shouldKeepBoldSentence(part.text, wordSet),
          isGap: false,
        });
      }
    }
  }

  for (let i = 1; i < rawTokens.length - 1; i += 1) {
    if (rawTokens[i].isGap && rawTokens[i - 1].bold && rawTokens[i + 1].bold) {
      rawTokens[i].bold = true;
    }
  }

  const merged: Array<{ text: string; bold: boolean }> = [];
  for (const token of rawTokens) {
    const prev = merged[merged.length - 1];
    if (prev && prev.bold === token.bold) {
      prev.text += token.text;
    } else {
      merged.push({ text: token.text, bold: token.bold });
    }
  }

  return merged
    .map((entry) => (entry.bold ? wrapBoldPreservingOuterSpace(entry.text) : entry.text))
    .join('');
}

function matchedSquareBracketRanges(text: string): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  const stack: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '[') {
      stack.push(i);
    } else if (text[i] === ']' && stack.length > 0) {
      const start = stack.pop()!;
      if (stack.length === 0) {
        ranges.push([start, i + 1]);
      }
    }
  }
  return ranges;
}

export function stripBoldFromSquareBrackets(text: string): string {
  if (!text || (!text.includes('[') && !text.includes(']'))) return text;
  if (!text.includes('**')) return text;

  const bracketRanges = matchedSquareBracketRanges(text);
  const runs: Array<{ text: string; bold: boolean }> = [];
  const pushRun = (chunk: string, bold: boolean) => {
    if (!chunk) return;
    const prev = runs[runs.length - 1];
    if (prev && prev.bold === bold) {
      prev.text += chunk;
    } else {
      runs.push({ text: chunk, bold });
    }
  };

  let cursor = 0;
  for (const part of text.split(/(\*\*[\s\S]+?\*\*)/g)) {
    if (!part) continue;
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const innerStart = cursor + 2;
      const inner = part.slice(2, -2);
      for (let i = 0; i < inner.length; i += 1) {
        const ch = inner[i];
        const inBracket = ch === '[' || ch === ']' || isProtected(innerStart + i, bracketRanges);
        pushRun(ch, !inBracket);
      }
    } else {
      pushRun(part, false);
    }
    cursor += part.length;
  }

  return runs
    .map((entry) => (entry.bold ? wrapBoldPreservingOuterSpace(entry.text) : entry.text))
    .join('');
}

const LEADING_BOLD_DASH_RE = /^([ \t]*[-–][ \t]+|[ \t]*[-–]$)/;
const TRAILING_BOLD_DASH_RE = /([ \t]+[-–][ \t]*)$/;
const ORPHAN_BRACKET_MERGE_MAX_GAP = 30;
const ORPHAN_BRACKET_MERGE_BLOCKER_RE = /[\*\n[\]().?!:]/;

export function normalizeUnmatchedClosingBrackets(text: string): string {
  if (!text || !text.includes(']')) return text;

  const chars = text.split('');
  let depth = 0;
  let lastClosedEnd = -1;

  for (let i = 0; i < chars.length; i += 1) {
    if (chars[i] === '[') {
      depth += 1;
    } else if (chars[i] === ']') {
      if (depth > 0) {
        depth -= 1;
        if (depth === 0) {
          lastClosedEnd = i;
        }
      } else {
        const gap = lastClosedEnd >= 0 ? text.slice(lastClosedEnd + 1, i) : '';
        const canMergeWithPrevious =
          lastClosedEnd >= 0 &&
          gap.length > 0 &&
          gap.length <= ORPHAN_BRACKET_MERGE_MAX_GAP &&
          !ORPHAN_BRACKET_MERGE_BLOCKER_RE.test(gap);

        if (canMergeWithPrevious) {
          chars[lastClosedEnd] = '';
          lastClosedEnd = i;
        } else {
          chars[i] = '';
        }
      }
    }
  }

  return chars.join('');
}

export function trimBoldEdgeDashes(text: string): string {
  if (!text || !text.includes('**')) return text;
  if (!text.includes('-') && !text.includes('–')) return text;

  return text
    .split(/(\*\*[\s\S]+?\*\*)/g)
    .map((part) => {
      if (!(part.startsWith('**') && part.endsWith('**') && part.length >= 4)) {
        return part;
      }
      let inner = part.slice(2, -2);
      let prefix = '';
      let suffix = '';

      const leadingMatch = inner.match(LEADING_BOLD_DASH_RE);
      if (leadingMatch) {
        prefix = leadingMatch[1];
        inner = inner.slice(prefix.length);
      }

      const trailingMatch = inner.match(TRAILING_BOLD_DASH_RE);
      if (trailingMatch) {
        suffix = trailingMatch[1];
        inner = inner.slice(0, inner.length - suffix.length);
      }

      if (!prefix && !suffix) return part;
      return `${prefix}${wrapBoldPreservingOuterSpace(inner)}${suffix}`;
    })
    .join('');
}

export function normalizeSteinsaltzSpacing(text: string): string {
  if (!text) return '';
  return text
    .replace(/\[[ \t]+/g, '[')
    .replace(/[ \t]+\]/g, ']')
    .replace(/\([ \t]+/g, '(')
    .replace(/[ \t]+\)/g, ')')
    .replace(/[ \t]{2,}/g, ' ');
}

export function normalizeSteinsaltzFormatting(text: string): string {
  if (!text) return '';
  const withBalancedBrackets = normalizeUnmatchedClosingBrackets(text);
  const withoutBracketBold = stripBoldFromSquareBrackets(withBalancedBrackets);
  const withoutEdgeDashes = trimBoldEdgeDashes(withoutBracketBold);
  return normalizeSteinsaltzSpacing(withoutEdgeDashes);
}

function extractGemaraQuotedPhrases(gemaraTexts: ReadonlyArray<string>): string[][] {
  const seen = new Set<string>();
  const phrases: string[][] = [];
  for (const text of gemaraTexts) {
    if (!text) continue;
    GEMARA_QUOTE_SPAN_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = GEMARA_QUOTE_SPAN_RE.exec(text))) {
      const words = tokenizeHebrewWords(match[1]).map((span) => span.norm);
      if (words.length < MIN_QUOTED_MATCH_WORDS) continue;
      const key = words.join(' ');
      if (seen.has(key)) continue;
      seen.add(key);
      phrases.push(words);
    }
  }
  phrases.sort((a, b) => b.length - a.length);
  return phrases;
}

function isCitationBoldSegment(part: string): boolean {
  if (!(part.startsWith('**') && part.endsWith('**') && part.length >= 4)) {
    return false;
  }
  const normalized = tokenizeHebrewWords(part.slice(2, -2))
    .map((span) => span.norm)
    .join(' ');
  return CITATION_KEYWORD_RE.test(normalized);
}

function findUniquePhraseSpan(
  words: WordSpan[],
  phrase: ReadonlyArray<string>,
): [number, number] | null {
  const limit = words.length - phrase.length;
  let foundStart = -1;
  for (let i = 0; i <= limit; i += 1) {
    let matched = true;
    for (let j = 0; j < phrase.length; j += 1) {
      if (words[i + j].norm !== phrase[j]) {
        matched = false;
        break;
      }
    }
    if (!matched) continue;
    if (foundStart !== -1) return null;
    foundStart = i;
  }
  if (foundStart === -1) return null;
  return [words[foundStart].start, words[foundStart + phrase.length - 1].end];
}

function emphasizeCitationQuoteMatch(
  plainPart: string,
  prevBoldPart: string,
  quotedPhrases: ReadonlyArray<ReadonlyArray<string>>,
): string {
  if (quotedPhrases.length === 0 || !isCitationBoldSegment(prevBoldPart)) {
    return plainPart;
  }
  const match = plainPart.match(LEADING_VERSE_QUOTE_RE);
  if (!match) return plainPart;

  const prefix = match[1];
  const verse = match[2];
  const closing = match[3];
  const rest = plainPart.slice(match[0].length);
  const words = tokenizeHebrewWords(verse);
  if (words.length < MIN_QUOTED_MATCH_WORDS) return plainPart;

  for (const phrase of quotedPhrases) {
    if (phrase.length > words.length) continue;
    const span = findUniquePhraseSpan(words, phrase);
    if (!span) continue;
    const [start, end] = span;
    const updatedVerse = `${verse.slice(0, start)}**${verse.slice(start, end)}**${verse.slice(end)}`;
    return `${prefix}${updatedVerse}${closing}${rest}`;
  }

  return plainPart;
}

export function emphasizeSteinsaltzFromGemara(
  steinsaltzText: string,
  gemaraTexts: ReadonlyArray<string>,
): string {
  if (!steinsaltzText) return '';
  const normalized = normalizeSteinsaltzFormatting(steinsaltzText);
  if (gemaraTexts.length === 0) return normalized;

  const corpus = buildGemaraMatchCorpus(gemaraTexts);
  if (!corpus.trim()) return normalized;

  const wordSet = buildGemaraWordSet(corpus);
  const quotedPhrases = extractGemaraQuotedPhrases(gemaraTexts);
  const sanitized = normalized
    .split(/(\*\*[\s\S]+?\*\*)/g)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return sanitizeBoldSegment(part.slice(2, -2), wordSet);
      }
      return part;
    })
    .join('');

  const parts = sanitized.split(/(\*\*[\s\S]+?\*\*)/g);
  const emphasized = parts
    .map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return part;
      }
      const matched = emphasizePlainAgainstGemara(part, corpus, {
        boldBefore: index > 0,
        boldAfter: index < parts.length - 1,
      });
      if (matched !== part || index === 0) {
        return matched;
      }
      return emphasizeCitationQuoteMatch(matched, parts[index - 1], quotedPhrases);
    })
    .join('');

  return normalizeSteinsaltzSpacing(trimBoldEdgeDashes(emphasized));
}
