import {
  QUOTES,
  DAF_YOMI_QUOTES,
  formatQuote,
  getRandomQuote,
  getRandomQuoteItem,
  pickAnotherQuote,
  getDailyQuote,
  getDailyQuoteStride,
  getQuotePool,
  isDafYomiOnlyQuote,
  getQuotesByCategory,
  DafYomiQuote,
  QuoteCategory,
} from '../quotes';

describe('quotes utility', () => {
  it('contains a rich list of verified quotes with valid schema', () => {
    expect(QUOTES.length).toBeGreaterThanOrEqual(150);

    const validCategories: QuoteCategory[] = [
      'chazal',
      'tanakh',
      'avot',
      'gedolim',
      'chassidut',
      'daf_yomi',
      'inspiration',
    ];

    const ids = new Set<string>();

    for (const quote of QUOTES) {
      expect(quote.id).toBeTruthy();
      expect(ids.has(quote.id)).toBe(false);
      ids.add(quote.id);

      expect(quote.text).toBeTruthy();
      expect(quote.text.trim().length).toBeGreaterThan(0);
      expect(validCategories).toContain(quote.category);

      expect(quote.text).not.toContain('\u2014');
      expect(quote.text).not.toContain('--');
      if (quote.source) {
        expect(quote.source).not.toContain('\u2014');
        expect(quote.source).not.toContain('--');
      }
      if (quote.author) {
        expect(quote.author).not.toContain('\u2014');
      }
    }
  });

  it('has no duplicate quote texts', () => {
    const normalized = QUOTES.map((quote) => quote.text.replace(/[^\u05d0-\u05ea]/g, ''));
    expect(new Set(normalized).size).toBe(QUOTES.length);
  });

  it('verifies key corrected sources and attributions', () => {
    const pesachim = QUOTES.find((q) => q.id === 'chazal-pesachim-50a');
    expect(pesachim?.source).toBe('פסחים נ.');

    const kiddushin = QUOTES.find((q) => q.id === 'chazal-kiddushin-40b');
    expect(kiddushin?.text).toBe('תלמוד גדול, שהתלמוד מביא לידי מעשה');

    const rambam = QUOTES.find((q) => q.id === 'gedolim-rambam-3-1');
    expect(rambam?.source).toBe('רמב״ם, הלכות תלמוד תורה ג, א');
  });

  it('gives every attributed quote a source', () => {
    for (const quote of QUOTES) {
      if (quote.author) {
        expect(quote.source).toBeTruthy();
      }
    }
  });

  it('formats quotes with and without sources correctly', () => {
    const quoteWithSource: DafYomiQuote = {
      id: 'test-1',
      text: 'עשה תורתך קבע',
      source: 'פרקי אבות א, טו',
      category: 'avot',
    };
    expect(formatQuote(quoteWithSource)).toBe('עשה תורתך קבע (פרקי אבות א, טו)');

    const quoteWithoutSource: DafYomiQuote = {
      id: 'test-2',
      text: 'דף אחרי דף, יום אחרי יום - כך כובשים את הש״ס.',
      category: 'inspiration',
    };
    expect(formatQuote(quoteWithoutSource)).toBe(
      'דף אחרי דף, יום אחרי יום - כך כובשים את הש״ס.'
    );
  });

  it('provides DAF_YOMI_QUOTES corresponding to QUOTES', () => {
    expect(DAF_YOMI_QUOTES.length).toBe(QUOTES.length);
    expect(DAF_YOMI_QUOTES[0]).toBe(formatQuote(QUOTES[0]));
  });

  it('getRandomQuote returns a formatted string from DAF_YOMI_QUOTES', () => {
    const quote = getRandomQuote();
    expect(typeof quote).toBe('string');
    expect(DAF_YOMI_QUOTES).toContain(quote);
  });

  it('getRandomQuoteItem returns a valid DafYomiQuote item', () => {
    const item = getRandomQuoteItem();
    expect(item).toBeDefined();
    expect(QUOTES).toContain(item);
  });

  it('pickAnotherQuote returns a different quote from the current one', () => {
    const current = QUOTES[0];
    for (let i = 0; i < 20; i += 1) {
      const next = pickAnotherQuote(current.id);
      expect(next.id).not.toBe(current.id);
      expect(QUOTES).toContain(next);
    }
  });

  it('getDailyQuote returns a deterministic quote for a given date', () => {
    const dateA = new Date(2026, 4, 15);
    const dateB = new Date(2026, 4, 15);
    const quoteA = getDailyQuote(dateA);
    const quoteB = getDailyQuote(dateB);

    expect(quoteA).toEqual(quoteB);
    expect(quoteA.id).toBeTruthy();
  });

  it('getDailyQuote is stable across the hours of one local day', () => {
    const morning = new Date(2026, 11, 7, 0, 5);
    const night = new Date(2026, 11, 7, 23, 55);
    expect(getDailyQuote(morning).id).toBe(getDailyQuote(night).id);
  });

  it('getDailyQuote does not repeat within a full year', () => {
    const seen = new Set<string>();
    const start = new Date(2026, 0, 1);
    for (let offset = 0; offset < Math.min(365, QUOTES.length); offset += 1) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset);
      seen.add(getDailyQuote(date).id);
    }
    expect(seen.size).toBe(Math.min(365, QUOTES.length));
  });

  it('getDailyQuote returns different quotes on consecutive days', () => {
    const first = getDailyQuote(new Date(2026, 5, 10));
    const second = getDailyQuote(new Date(2026, 5, 11));
    expect(first.id).not.toBe(second.id);
  });

  it('getDailyQuoteStride is coprime with the list length', () => {
    for (const length of [2, 10, 129, 323, 365, 366]) {
      const stride = getDailyQuoteStride(length);
      let a = stride;
      let b = length;
      while (b !== 0) {
        [a, b] = [b, a % b];
      }
      expect(a).toBe(1);
    }
  });

  it('personal study pool excludes daf yomi specific quotes', () => {
    const pool = getQuotePool(true);
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.length).toBeLessThan(QUOTES.length);
    expect(pool.every((quote) => !isDafYomiOnlyQuote(quote))).toBe(true);
    expect(pool.some((quote) => quote.category === 'daf_yomi')).toBe(false);
    expect(getQuotePool(false)).toBe(QUOTES);
  });

  it('getDailyQuote and pickAnotherQuote respect a custom pool', () => {
    const pool = getQuotePool(true);
    const poolIds = new Set(pool.map((quote) => quote.id));
    for (let day = 0; day < 40; day += 1) {
      const quote = getDailyQuote(new Date(2026, 0, 1 + day), pool);
      expect(poolIds.has(quote.id)).toBe(true);
      const other = pickAnotherQuote(quote.id, pool);
      expect(poolIds.has(other.id)).toBe(true);
      expect(other.id).not.toBe(quote.id);
    }
  });

  it('filters quotes by category correctly', () => {
    const chazalQuotes = getQuotesByCategory('chazal');
    expect(chazalQuotes.length).toBeGreaterThan(0);
    expect(chazalQuotes.every((q) => q.category === 'chazal')).toBe(true);

    const dafYomiQuotes = getQuotesByCategory('daf_yomi');
    expect(dafYomiQuotes.length).toBeGreaterThan(0);
    expect(dafYomiQuotes.every((q) => q.category === 'daf_yomi')).toBe(true);

    const avotQuotes = getQuotesByCategory('avot');
    expect(avotQuotes.length).toBeGreaterThan(0);
    expect(avotQuotes.every((q) => q.category === 'avot')).toBe(true);
  });
});
