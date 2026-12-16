import type { SefariaCommentatorKey } from './sefariaCommentators';
import {
  emphasizeSteinsaltzFromGemara,
  normalizeSteinsaltzFormatting,
} from './steinsaltzGemaraEmphasis';

export type CommentaryRun = {
  text: string;
  isGemara: boolean;
};

const RASHI_DASH_RE = /\s+([–—−-])\s+/;
const MAX_PERIOD_DIBUR_LENGTH = 100;
const HEBREW_NIKUD = '[\\u0591-\\u05C7]*';
const GERESH = '[\\u05F3\\u05F4\\u2019\']';

function heLetters(letters: string): string {
  return letters
    .split('')
    .map((letter) => `${letter}${HEBREW_NIKUD}`)
    .join('');
}

const INSERTED_MATNI_LABEL = 'מַתְנִי׳';

const MATNI_LABEL_RE = new RegExp(`(?<![\\u05D0-\\u05EA])${heLetters('מתני')}${GERESH}`);

const EXISTING_SECTION_HEADING_RE = new RegExp(
  `^(?:${heLetters('גמ')}${GERESH}|${heLetters('משנה')}\\s*:|${heLetters('הלכה')}\\s*:|${heLetters('הדרן')})`,
);

const GEMARA_SECTION_LABEL_RE = new RegExp(
  `(?<![\\u05D0-\\u05EA])(?:${heLetters('מתני')}${GERESH}|${heLetters('גמ')}${GERESH}|${heLetters('משנה')}\\s*:|${heLetters('הלכה')}\\s*:)`,
  'g',
);

const HEBREW_LETTER_PREFIX = '(?:[\\u05D0-\\u05EA]\\s+)?';

const STEINSALTZ_MISHNAH_RE = new RegExp(`\\*\\*${HEBREW_LETTER_PREFIX}${heLetters('משנה')}\\*\\*`);
const STEINSALTZ_GEMARA_RE = new RegExp(`\\*\\*${HEBREW_LETTER_PREFIX}${heLetters('גמרא')}\\*\\*`);
const STEINSALTZ_LETTER_HEADING_RE = new RegExp(
  `^\\u200F?\\*\\*[\\u05D0-\\u05EA](?:[\\.\\u05F3'\\u05F4])?\\s+(${heLetters('משנה')}|${heLetters('גמרא')})\\*\\*`,
);
const STEINSALTZ_LETTER_BOLD_RE = /^\u200F?\*\*[\u05D0-\u05EA](?:[\.\u05F3'\u05F4])?\*\*\s*/;
const STEINSALTZ_LETTER_PLAIN_RE = /^\u200F?[\u05D0-\u05EA](?:[\.\u05F3'\u05F4])?\s+/;
const STEINSALTZ_PLAIN_ABBREV_RE = /^\u200F?[רה][\u05F3'\u05F4]\s+/;

const MISHNAH_SPAN_OPEN_RE = new RegExp(
  `^(?:${heLetters('מתני')}${GERESH}|${heLetters('משנה')}\\s*:|${HEBREW_LETTER_PREFIX}${heLetters('משנה')}\\*\\*)`,
);

const MISHNAH_SPAN_CLOSE_RE = new RegExp(
  `^(?:${heLetters('גמ')}${GERESH}|${HEBREW_LETTER_PREFIX}${heLetters('גמרא')}(?:\\*\\*|\\s|$)|${heLetters('הלכה')}\\s*:)`,
);

const HADRAN_HEADING_RE = new RegExp(`^${heLetters('הדרן')}`);

export function isMishnahHeading(text: string): boolean {
  if (!text) return false;
  return MATNI_LABEL_RE.test(text);
}

function sectionStart(text: string): string {
  return text.replace(/^\u200F/, '').replace(/^\s+/, '').replace(/^\*\*/, '').replace(/^\s+/, '');
}

function isHadranHeading(part: string): boolean {
  return HADRAN_HEADING_RE.test(sectionStart(part));
}

function isMishnahSpanOpen(part: string): boolean {
  return (
    MISHNAH_SPAN_OPEN_RE.test(sectionStart(part)) ||
    isMishnahHeading(part) ||
    STEINSALTZ_MISHNAH_RE.test(part)
  );
}

function isMishnahSpanClose(part: string): boolean {
  return MISHNAH_SPAN_CLOSE_RE.test(sectionStart(part)) || STEINSALTZ_GEMARA_RE.test(part);
}

function detectInitialMishnahState(parts: ReadonlyArray<string | null>): boolean {
  for (const part of parts) {
    if (part == null) continue;
    if (isHadranHeading(part)) {
      return false;
    }
    if (isMishnahSpanOpen(part)) {
      return false;
    }
    if (isMishnahSpanClose(part)) {
      return true;
    }
  }
  return false;
}

export function mishnahSpanFlags(parts: ReadonlyArray<string | null>): boolean[] {
  let inMishnah = detectInitialMishnahState(parts);
  return parts.map((part) => {
    if (part == null) return false;
    if (isHadranHeading(part)) {
      inMishnah = false;
      return false;
    }
    if (isMishnahSpanClose(part)) {
      inMishnah = false;
      return false;
    }
    if (isMishnahSpanOpen(part)) {
      inMishnah = true;
      return true;
    }
    return inMishnah;
  });
}

export interface AlignedSpanPart {
  text: string;
  segmentIndex?: number;
}

export function alignedMishnahSpanFlags(
  parts: ReadonlyArray<AlignedSpanPart | null>,
  gemaraTexts: ReadonlyArray<string>,
): boolean[] {
  const canAlign =
    gemaraTexts.length > 0 &&
    parts.every(
      (part) =>
        part == null ||
        (part.segmentIndex != null &&
          part.segmentIndex >= 0 &&
          part.segmentIndex < gemaraTexts.length),
    );

  if (!canAlign) {
    return mishnahSpanFlags(parts.map((part) => (part ? part.text : null)));
  }

  const gemaraFlags = mishnahSpanFlags(gemaraTexts);
  return parts.map((part) => (part ? gemaraFlags[part.segmentIndex!] : false));
}

export function stripEmDash(text: string): string {
  if (!text) return '';
  return text
    .replace(/\u2014/g, '-')
    .replace(/&mdash;/gi, '-')
    .replace(/&#8212;/g, '-')
    .replace(/&#x2014;/gi, '-')
    .replace(/--+/g, '-');
}

function stripHtmlToText(html: string): string {
  const stripped = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '-')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '-')
    .replace(/&#x2013;/gi, '–')
    .replace(/&#x2014;/gi, '-')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[ \t\u00A0\u2000-\u200A\u202F\u205F\u3000]{2,}/g, ' ')
    .trim();
  return stripEmDash(stripped);
}

function wrapBareLabel(match: string, offset: number, full: string): string {
  const before = full.slice(Math.max(0, offset - 2), offset);
  const after = full.slice(offset + match.length, offset + match.length + 2);
  if (before.endsWith('**') || after.startsWith('**')) {
    return match;
  }
  return `**${match}**`;
}

export function emphasizeGemaraSectionLabels(text: string): string {
  if (!text) return '';
  return text.replace(GEMARA_SECTION_LABEL_RE, wrapBareLabel);
}

function leadingEmphasisInner(html: string): string | null {
  const match = html.match(/^\s*<(big|strong)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/i);
  if (!match) return null;

  const nested = match[2].match(/<(big|strong)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/i);
  const inner = nested?.[2] ?? match[2];
  const text = stripHtmlToText(inner);
  return text || null;
}

function shouldInsertMatniLabel(html: string, stripped: string): boolean {
  if (MATNI_LABEL_RE.test(stripped)) return false;
  const inner = leadingEmphasisInner(html);
  if (!inner) return false;
  return !EXISTING_SECTION_HEADING_RE.test(inner);
}

function hasUnclosedSquareBracket(text: string): boolean {
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '[') {
      depth += 1;
    } else if (text[i] === ']' && depth > 0) {
      depth -= 1;
    }
  }
  return depth > 0;
}

function protectSmallTagContent(html: string): string {
  return html.replace(
    /<small(?:\s[^>]*)?>([\s\S]*?)<\/small>/gi,
    (_match, inner: string, offset: number, full: string) => {
      const stripped = String(inner).replace(/<[^>]+>/g, '').trim();
      if (!stripped) return '';
      if (/[\[\]()]/.test(stripped) || hasUnclosedSquareBracket(full.slice(0, offset))) {
        return stripped;
      }
      return `[${stripped}]`;
    },
  );
}

export function cleanCommentaryHtml(html: string): string {
  if (!html) return '';

  const withProtectedSmall = protectSmallTagContent(html);
  const withMarkers = withProtectedSmall.replace(
    /<(b|strong|big)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi,
    (_match, _tag, inner: string) => {
      const stripped = String(inner).replace(/<[^>]+>/g, '');
      return stripped ? `**${stripped}**` : '';
    },
  );

  return stripHtmlToText(withMarkers);
}

export function prepareGemaraText(html: string): string {
  const source = html || '';
  const stripped = stripHtmlToText(source);
  const withMatni = shouldInsertMatniLabel(source, stripped)
    ? `${INSERTED_MATNI_LABEL} ${stripped}`
    : stripped;
  return emphasizeGemaraSectionLabels(withMatni);
}

const RASHI_DIBUR_CACHE_LIMIT = 500;
const rashiDiburCache = new Map<string, string>();

export function emphasizeRashiDibur(text: string): string {
  if (!text) return text;

  const cached = rashiDiburCache.get(text);
  if (cached !== undefined) {
    rashiDiburCache.delete(text);
    rashiDiburCache.set(text, cached);
    return cached;
  }

  const result = text
    .split('\n\n')
    .map((block) => emphasizeRashiDiburBlock(block))
    .join('\n\n');

  if (rashiDiburCache.size >= RASHI_DIBUR_CACHE_LIMIT) {
    const oldestKey = rashiDiburCache.keys().next().value;
    if (oldestKey !== undefined) {
      rashiDiburCache.delete(oldestKey);
    }
  }
  rashiDiburCache.set(text, result);
  return result;
}

function emphasizeRashiDiburBlock(block: string): string {
  if (!block || block.includes('**')) return block;

  const dashMatch = block.match(RASHI_DASH_RE);
  const dashIndex = dashMatch?.index ?? -1;
  const head = dashIndex >= 0 ? block.slice(0, dashIndex) : block;
  const periodMatch = head.match(/^([\s\S]*?\.)(?:\s+|$)/);
  const periodDibur = periodMatch?.[1]?.trim() ?? '';

  if (periodDibur && periodDibur.length <= MAX_PERIOD_DIBUR_LENGTH) {
    const rest = block.slice(periodMatch![0].length).trim();
    return rest ? `**${periodDibur}** ${rest}` : `**${periodDibur}**`;
  }

  if (dashMatch && dashIndex > 0) {
    const dibur = block.slice(0, dashIndex).trim();
    const rest = block.slice(dashIndex + dashMatch[0].length).trim();
    if (!dibur) return block;
    const dashChar = dashMatch[1] === '\u2014' ? '-' : dashMatch[1];
    return rest ? `**${dibur}** ${dashChar} ${rest}` : `**${dibur}**`;
  }

  return block;
}

function stripSteinsaltzSectionLetter(block: string): string {
  const headingMatch = block.match(STEINSALTZ_LETTER_HEADING_RE);
  if (headingMatch) {
    return `**${headingMatch[1]}**${block.slice(headingMatch[0].length)}`;
  }
  if (STEINSALTZ_LETTER_BOLD_RE.test(block)) {
    return block.replace(STEINSALTZ_LETTER_BOLD_RE, '');
  }
  if (STEINSALTZ_PLAIN_ABBREV_RE.test(block)) {
    return block;
  }
  return block.replace(STEINSALTZ_LETTER_PLAIN_RE, '');
}

export function stripSteinsaltzSectionLetters(text: string): string {
  if (!text) return '';
  return text
    .split('\n\n')
    .map((block) => stripSteinsaltzSectionLetter(block))
    .join('\n\n');
}

export function fixHebrewDigitArtifacts(text: string): string {
  if (!text) return '';
  return text.replace(/([\u05D0-\u05EA])\d+([\u05D0-\u05EA])/g, '$1$2');
}

export function prepareSteinsaltzPlainText(
  text: string,
  gemaraTexts?: ReadonlyArray<string>,
): string {
  const prepared = normalizeSteinsaltzFormatting(
    fixHebrewDigitArtifacts(stripSteinsaltzSectionLetters(text || '')),
  );
  if (!gemaraTexts || gemaraTexts.length === 0) {
    return prepared;
  }
  return emphasizeSteinsaltzFromGemara(prepared, gemaraTexts);
}

export function prepareCommentaryText(
  html: string,
  commentator: SefariaCommentatorKey,
  gemaraTexts?: ReadonlyArray<string>,
): string {
  const cleaned = cleanCommentaryHtml(html);
  if (commentator === 'steinsaltz') {
    return prepareSteinsaltzPlainText(cleaned, gemaraTexts);
  }
  return emphasizeRashiDibur(cleaned);
}

const PARSE_RUNS_CACHE_LIMIT = 500;
const parseRunsCache = new Map<string, CommentaryRun[]>();

export function parseCommentaryRuns(text: string): CommentaryRun[] {
  if (!text) return [];

  const cached = parseRunsCache.get(text);
  if (cached !== undefined) {
    parseRunsCache.delete(text);
    parseRunsCache.set(text, cached);
    return cached;
  }

  const result = text
    .split(/(\*\*[\s\S]+?\*\*)/g)
    .filter((part) => part.length > 0)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return { text: part.slice(2, -2), isGemara: true };
      }
      return { text: part, isGemara: false };
    })
    .filter((run) => run.text.length > 0);

  if (parseRunsCache.size >= PARSE_RUNS_CACHE_LIMIT) {
    const oldestKey = parseRunsCache.keys().next().value;
    if (oldestKey !== undefined) {
      parseRunsCache.delete(oldestKey);
    }
  }
  parseRunsCache.set(text, result);
  return result;
}
