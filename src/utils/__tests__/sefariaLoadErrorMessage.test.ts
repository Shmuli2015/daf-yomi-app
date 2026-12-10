import { describeSefariaLoadError } from '../sefariaLoadErrorMessage';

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

  it('uses the generic message for a network error when nikud is unavailable', () => {
    expect(
      describeSefariaLoadError(new TypeError('Network request failed'), {
        gemaraNikud: true,
        nikudAvailable: false,
      }),
    ).toBe('שגיאה בטעינת הטקסט');
  });

  it.each([new Error('HTTP 404'), 'text', null, undefined, 500])(
    'uses the generic message for %p',
    (error) => {
      expect(describeSefariaLoadError(error, withNikudAvailable)).toBe('שגיאה בטעינת הטקסט');
    },
  );
});
