import {
  describeSefariaLoadError,
  describeSefariaLoadErrorDetail,
} from '../sefariaLoadErrorMessage';

const withNikudAvailable = { gemaraNikud: true, nikudAvailable: true };

describe('describeSefariaLoadError', () => {
  it('shows a hebrew error message as is', () => {
    expect(describeSefariaLoadError(new Error('הדף לא נמצא'), withNikudAvailable)).toBe(
      'הדף לא נמצא',
    );
  });

  it('explains the missing offline version with nikud', () => {
    expect(describeSefariaLoadError(new TypeError('Network request failed'), withNikudAvailable)).toBe(
      'אין חיבור לרשת והגרסה עם ניקוד של הדף לא שמורה במכשיר',
    );
  });

  it('explains the missing offline version without nikud', () => {
    expect(
      describeSefariaLoadError(new TypeError('Network request failed'), {
        gemaraNikud: false,
        nikudAvailable: true,
      }),
    ).toBe('אין חיבור לרשת והגרסה בלי ניקוד של הדף לא שמורה במכשיר');
  });

  it('explains a network error when nikud is unavailable', () => {
    expect(
      describeSefariaLoadError(new TypeError('Network request failed'), {
        gemaraNikud: true,
        nikudAvailable: false,
      }),
    ).toBe('אין חיבור לרשת והדף לא שמור במכשיר');
  });

  it('explains a timeout abort', () => {
    const error = new Error('Aborted');
    error.name = 'AbortError';
    expect(describeSefariaLoadError(error, withNikudAvailable)).toBe('הטעינה נתקעה. נסו שוב.');
  });

  it('does not treat a network TypeError as a timeout', () => {
    expect(describeSefariaLoadError(new TypeError('Network request failed'), withNikudAvailable)).toBe(
      'אין חיבור לרשת והגרסה עם ניקוד של הדף לא שמורה במכשיר',
    );
  });

  it('explains an HTTP server error', () => {
    expect(
      describeSefariaLoadError(
        new Error('Failed to fetch https://www.sefaria.org/api/texts/Temurah.10b: HTTP 503'),
        withNikudAvailable,
      ),
    ).toBe('ספריא החזירה שגיאה. נסו שוב.');
  });

  it('explains a missing Sefaria page', () => {
    expect(
      describeSefariaLoadError(
        new Error('Failed to fetch https://www.sefaria.org/api/texts/Temurah.10b: HTTP 404'),
        withNikudAvailable,
      ),
    ).toBe('הדף לא נמצא בספריא');
  });

  it('explains empty Sefaria text', () => {
    expect(
      describeSefariaLoadError(new Error('Sefaria returned empty text'), withNikudAvailable),
    ).toBe('ספריא לא החזירה טקסט לדף זה');
  });

  it.each(['text', null, undefined, 500])(
    'uses the generic message for %p',
    (error) => {
      expect(describeSefariaLoadError(error, withNikudAvailable)).toBe('שגיאה בטעינת הטקסט');
    },
  );
});

describe('describeSefariaLoadErrorDetail', () => {
  it('keeps the technical HTTP message and strips query strings', () => {
    expect(
      describeSefariaLoadErrorDetail(
        new Error(
          'Failed to fetch https://www.sefaria.org/api/texts/Temurah.10b?context=0&commentary=0: HTTP 503',
        ),
      ),
    ).toBe('Failed to fetch https://www.sefaria.org/api/texts/Temurah.10b: HTTP 503');
  });

  it('includes a non-generic error name', () => {
    const error = new Error('Aborted');
    error.name = 'AbortError';
    expect(describeSefariaLoadErrorDetail(error)).toBe('AbortError: Aborted');
  });
});
