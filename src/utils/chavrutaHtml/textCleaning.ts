import type { Amud } from '../dafNavigation';
import type { ChavrutaBodyPart, ChavrutaFootnote, DraftFootnote } from './types';

const GEMATRIA_VALUES: Record<string, number> = {
  א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9,
  י: 10, כ: 20, ך: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50,
  ס: 60, ע: 70, פ: 80, ף: 80, צ: 90, ץ: 90,
  ק: 100, ר: 200, ש: 300, ת: 400,
};

export const FOOTNOTE_TOKEN_PATTERN = /\[\[fn:(\d+)\]\]/g;

export const RAW_FOOTNOTE_TOKEN_PATTERN = /\[\[fn:(\d+[\u05D0-\u05EA]?)\]\]/g;

export function gematriaToNumber(value: string): number {
  const letters = value.replace(/[^\u05D0-\u05EA]/g, '');
  if (!letters) return 0;

  let total = 0;
  for (const letter of letters) {
    const letterValue = GEMATRIA_VALUES[letter];
    if (letterValue === undefined) return 0;
    total += letterValue;
  }
  return total;
}

export function buildAmudKey(dafNum: number, amud: Amud): string {
  return `${dafNum}${amud}`;
}

export function buildFootnoteToken(id: number): string {
  return `[[fn:${id}]]`;
}

export function chavrutaFootnoteLabel(
  footnote: Pick<ChavrutaFootnote, 'n' | 'suffix'>,
): string {
  return `${footnote.n}${footnote.suffix}`;
}

export function buildRawFootnoteToken(n: number, suffix: string): string {
  return `[[fn:${n}${suffix}]]`;
}

export function compareDraftFootnotes(a: DraftFootnote, b: DraftFootnote): number {
  if (a.n !== b.n) return a.n - b.n;
  if (a.suffix === b.suffix) return 0;
  if (!a.suffix) return -1;
  if (!b.suffix) return 1;
  return a.suffix.localeCompare(b.suffix, 'he');
}

export function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '-')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '-')
    .replace(/&#x2013;/gi, '–')
    .replace(/&#x2014;/gi, '-')
    .replace(/&#(\d+);/g, (match, code) => {
      const value = Number(code);
      if (!Number.isInteger(value) || value < 0 || value > 0x10ffff) {
        return match;
      }
      return String.fromCodePoint(value);
    })
    .replace(/&amp;/gi, '&');
}

export function cleanText(html: string): string {
  const withBreaks = html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?p\b[^>]*>/gi, ' ')
    .replace(/<[^>]*>/g, '');

  return decodeEntities(withBreaks)
    .replace(/\u2014/g, '-')
    .replace(/--+/g, '-')
    .replace(/קפ\s+וסאי/g, 'קפוסאי')
    .replace(/\s+/g, ' ')
    .trim();
}

function markGemaraHtml(html: string): string {
  return html.replace(
    /<(b|strong|big)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi,
    (_match, _tag, inner: string) => `**${inner}**`,
  );
}

export function cleanChavrutaText(html: string): string {
  return cleanText(markGemaraHtml(html));
}

export function stripFootnoteTokens(text: string): string {
  return text
    .replace(new RegExp(RAW_FOOTNOTE_TOKEN_PATTERN.source, 'g'), ' ')
    .replace(new RegExp(FOOTNOTE_TOKEN_PATTERN.source, 'g'), ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function remapFootnoteTokens(
  text: string,
  idByLabel: Map<string, number>,
): string {
  return text.replace(RAW_FOOTNOTE_TOKEN_PATTERN, (_full, label: string) => {
    const id = idByLabel.get(label);
    return id == null ? '' : buildFootnoteToken(id);
  });
}

function parseGemaraRuns(text: string): { text: string; isGemara: boolean }[] {
  if (!text) return [];

  return text
    .split(/(\*\*[\s\S]+?\*\*)/g)
    .filter((part) => part.length > 0)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return { text: part.slice(2, -2), isGemara: true };
      }
      return { text: part, isGemara: false };
    })
    .filter((run) => run.text.length > 0);
}

export function parseChavrutaBodyParts(text: string): ChavrutaBodyPart[] {
  if (!text) return [];

  const parts: ChavrutaBodyPart[] = [];
  const pattern = new RegExp(FOOTNOTE_TOKEN_PATTERN.source, 'g');
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      for (const run of parseGemaraRuns(text.slice(lastIndex, match.index))) {
        parts.push({ kind: 'text', text: run.text, isGemara: run.isGemara });
      }
    }

    const id = Number(match[1]);
    if (Number.isFinite(id) && id > 0) {
      parts.push({ kind: 'footnote', id });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    for (const run of parseGemaraRuns(text.slice(lastIndex))) {
      parts.push({ kind: 'text', text: run.text, isGemara: run.isGemara });
    }
  }

  return parts;
}
