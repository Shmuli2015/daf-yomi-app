import {
  buildReaderErrorSupportMessage,
  resolveSteinsaltzSupportFailure,
} from '../readerErrorSupportMessage';

describe('buildReaderErrorSupportMessage', () => {
  it('builds a structured Steinsaltz page-load report', () => {
    expect(
      buildReaderErrorSupportMessage({
        source: 'steinsaltz',
        masechetHe: 'תמורה',
        dafNum: 10,
        amud: 'b',
        tref: 'Temurah.10b',
        gemaraNikud: true,
        nikudAvailable: true,
        failureKind: 'page',
        userMessage: 'ספריא החזירה שגיאה. נסו שוב.',
        technicalDetail: 'Failed to fetch https://www.sefaria.org/api/texts/Temurah.10b: HTTP 503',
      }),
    ).toBe(
      [
        'נתקלתי בבעיה בטעינת ביאור שטיינזלץ.',
        'מקור: ביאור שטיינזלץ',
        'מיקום: תמורה דף י\' ע״ב',
        'מזהה ספריא: Temurah.10b',
        'ניקוד: עם ניקוד',
        'סוג כשל: טעינת הדף',
        'הודעה למשתמש: ספריא החזירה שגיאה. נסו שוב.',
        'פרט טכני: Failed to fetch https://www.sefaria.org/api/texts/Temurah.10b: HTTP 503',
      ].join('\n'),
    );
  });

  it('reports a commentator-only Steinsaltz failure', () => {
    const message = buildReaderErrorSupportMessage({
      source: 'steinsaltz',
      masechetHe: 'תמורה',
      dafNum: 10,
      amud: 'b',
      tref: 'Temurah.10b',
      gemaraNikud: false,
      nikudAvailable: true,
      failureKind: 'commentator',
      userMessage: 'שגיאה בטעינת ביאור שטיינזלץ',
      failedCommentators: ['steinsaltz'],
      technicalDetail: 'failedCommentators: steinsaltz',
    });

    expect(message).toContain('סוג כשל: טעינת מפרש');
    expect(message).toContain('ניקוד: בלי ניקוד');
    expect(message).toContain('מפרשים שנכשלו: שטיינזלץ');
    expect(message).toContain('פרט טכני: failedCommentators: steinsaltz');
  });

  it('uses the mishnah tab label for classic reports', () => {
    const message = buildReaderErrorSupportMessage({
      source: 'classic',
      classicTabLabel: 'משנה',
      masechetHe: 'קינים',
      dafNum: 1,
      amud: 'a',
      failureKind: 'page',
      userMessage: 'שגיאה בטעינת הטקסט',
    });

    expect(message).toContain('נתקלתי בבעיה בטעינת משנה.');
    expect(message).toContain('מקור: משנה');
    expect(message).not.toContain('ניקוד:');
  });
});

describe('resolveSteinsaltzSupportFailure', () => {
  it('keeps a page-load failure when the daf itself failed', () => {
    expect(
      resolveSteinsaltzSupportFailure({
        pageError: 'ספריא החזירה שגיאה. נסו שוב.',
        pageErrorDetail: 'Failed to fetch https://www.sefaria.org/api/texts/Temurah.10b: HTTP 503',
        failedCommentators: ['steinsaltz'],
      }),
    ).toEqual({
      failureKind: 'page',
      userMessage: 'ספריא החזירה שגיאה. נסו שוב.',
      technicalDetail: 'Failed to fetch https://www.sefaria.org/api/texts/Temurah.10b: HTTP 503',
    });
  });

  it('reports a commentator failure when only Steinsaltz did not load', () => {
    expect(
      resolveSteinsaltzSupportFailure({
        pageError: null,
        pageErrorDetail: null,
        failedCommentators: ['rashi', 'steinsaltz'],
      }),
    ).toEqual({
      failureKind: 'commentator',
      userMessage: 'שגיאה בטעינת ביאור שטיינזלץ',
      technicalDetail: 'failedCommentators: rashi, steinsaltz',
      failedCommentators: ['rashi', 'steinsaltz'],
    });
  });
});
