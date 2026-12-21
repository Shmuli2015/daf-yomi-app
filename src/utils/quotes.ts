import type { DafYomiQuote, QuoteCategory } from '../data/quotes/quote.types';
import { CHAZAL_QUOTES } from '../data/quotes/chazal';
import { TANAKH_QUOTES } from '../data/quotes/tanakh';
import { AVOT_QUOTES } from '../data/quotes/avot';
import { GEDOLIM_QUOTES } from '../data/quotes/gedolim';
import { CHASSIDUT_QUOTES } from '../data/quotes/chassidut';
import { DAF_YOMI_CATEGORY_QUOTES } from '../data/quotes/dafYomi';
import { INSPIRATION_QUOTES } from '../data/quotes/inspiration';

export type { DafYomiQuote, QuoteCategory };

export const QUOTES: readonly DafYomiQuote[] = [
  ...CHAZAL_QUOTES,
  ...TANAKH_QUOTES,
  ...AVOT_QUOTES,
  ...GEDOLIM_QUOTES,
  ...CHASSIDUT_QUOTES,
  ...DAF_YOMI_CATEGORY_QUOTES,
  ...INSPIRATION_QUOTES,
];

export function formatQuote(quote: DafYomiQuote): string {
  if (!quote.source) {
    return quote.text;
  }
  return `${quote.text} (${quote.source})`;
}

export const DAF_YOMI_QUOTES: readonly string[] = QUOTES.map(formatQuote);

export function getRandomQuote(): string {
  const randomIndex = Math.floor(Math.random() * DAF_YOMI_QUOTES.length);
  return DAF_YOMI_QUOTES[randomIndex];
}

export function getRandomQuoteItem(): DafYomiQuote {
  const randomIndex = Math.floor(Math.random() * QUOTES.length);
  return QUOTES[randomIndex];
}

export function isDafYomiOnlyQuote(quote: DafYomiQuote): boolean {
  return quote.category === 'daf_yomi' || quote.dafYomiOnly === true;
}

export const PERSONAL_STUDY_QUOTES: readonly DafYomiQuote[] = QUOTES.filter(
  (quote) => !isDafYomiOnlyQuote(quote),
);

export function getQuotePool(personalOnly: boolean): readonly DafYomiQuote[] {
  return personalOnly ? PERSONAL_STUDY_QUOTES : QUOTES;
}

export function pickAnotherQuote(
  currentId?: string,
  pool: readonly DafYomiQuote[] = QUOTES,
): DafYomiQuote {
  if (pool.length <= 1) {
    return pool[0];
  }
  const currentIndex = pool.findIndex((quote) => quote.id === currentId);
  if (currentIndex < 0) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const offset = 1 + Math.floor(Math.random() * (pool.length - 1));
  return pool[(currentIndex + offset) % pool.length];
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getLocalDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY);
}

const GOLDEN_RATIO_CONJUGATE = 0.6180339887;

function greatestCommonDivisor(a: number, b: number): number {
  return b === 0 ? a : greatestCommonDivisor(b, a % b);
}

export function getDailyQuoteStride(length: number): number {
  if (length <= 2) return 1;
  let stride = Math.max(1, Math.round(length * GOLDEN_RATIO_CONJUGATE));
  while (greatestCommonDivisor(stride, length) !== 1) {
    stride += 1;
  }
  return stride;
}

export function getDailyQuote(
  date: Date = new Date(),
  pool: readonly DafYomiQuote[] = QUOTES,
): DafYomiQuote {
  if (pool.length === 0) {
    return QUOTES[0];
  }
  const length = pool.length;
  const stride = getDailyQuoteStride(length);
  const rawIndex = (getLocalDayNumber(date) * stride) % length;
  return pool[(rawIndex + length) % length];
}

export function getQuotesByCategory(
  category: QuoteCategory
): readonly DafYomiQuote[] {
  return QUOTES.filter((quote) => quote.category === category);
}
