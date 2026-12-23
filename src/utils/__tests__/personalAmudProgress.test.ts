import {
  getPersonalPartialAmud,
  resolveContinueAmud,
  resolvePersonalAmudProgress,
} from '../personalAmudProgress';

const MASECHET = 'Berachot';

describe('resolvePersonalAmudProgress', () => {
  it('starts with a partial record for the marked amud', () => {
    expect(
      resolvePersonalAmudProgress({ masechet: MASECHET, dafNum: 2, existing: null, amud: 'a' }),
    ).toEqual({ status: 'partial', amud: 'a' });
  });

  it('completes the daf when the other amud was already learned', () => {
    expect(
      resolvePersonalAmudProgress({
        masechet: MASECHET,
        dafNum: 2,
        existing: { status: 'partial', amud: 'a' },
        amud: 'b',
      }),
    ).toEqual({ status: 'learned', amud: null });
    expect(
      resolvePersonalAmudProgress({
        masechet: MASECHET,
        dafNum: 2,
        existing: { status: 'partial', amud: 'b' },
        amud: 'a',
      }),
    ).toEqual({ status: 'learned', amud: null });
  });

  it('keeps the same amud partial when marked twice', () => {
    expect(
      resolvePersonalAmudProgress({
        masechet: MASECHET,
        dafNum: 2,
        existing: { status: 'partial', amud: 'a' },
        amud: 'a',
      }),
    ).toEqual({ status: 'partial', amud: 'a' });
  });

  it('keeps a learned daf learned', () => {
    expect(
      resolvePersonalAmudProgress({
        masechet: MASECHET,
        dafNum: 2,
        existing: { status: 'learned', amud: null },
        amud: 'b',
      }),
    ).toEqual({ status: 'learned', amud: null });
  });

  it('completes the last daf when its only available amud is marked', () => {
    expect(
      resolvePersonalAmudProgress({ masechet: MASECHET, dafNum: 64, existing: null, amud: 'a' }),
    ).toEqual({ status: 'learned', amud: null });
  });

  it('treats a partial record without an amud as incomplete', () => {
    expect(
      resolvePersonalAmudProgress({
        masechet: MASECHET,
        dafNum: 2,
        existing: { status: 'partial', amud: null },
        amud: 'a',
      }),
    ).toEqual({ status: 'partial', amud: 'a' });
  });
});

describe('getPersonalPartialAmud', () => {
  it('returns null when no matching record exists', () => {
    expect(getPersonalPartialAmud([], MASECHET, 2)).toBeNull();
  });

  it('returns null for learned records', () => {
    expect(
      getPersonalPartialAmud(
        [{ masechet: MASECHET, daf_num: 2, status: 'learned', amud: null }],
        MASECHET,
        2,
      ),
    ).toBeNull();
  });

  it('returns the partial amud when matching record is partial', () => {
    expect(
      getPersonalPartialAmud(
        [{ masechet: MASECHET, daf_num: 2, status: 'partial', amud: 'a' }],
        MASECHET,
        2,
      ),
    ).toBe('a');
    expect(
      getPersonalPartialAmud(
        [{ masechet: MASECHET, daf_num: 2, status: 'partial', amud: 'b' }],
        MASECHET,
        2,
      ),
    ).toBe('b');
  });

  it('returns null when partial record has no amud', () => {
    expect(
      getPersonalPartialAmud(
        [{ masechet: MASECHET, daf_num: 2, status: 'partial', amud: null }],
        MASECHET,
        2,
      ),
    ).toBeNull();
  });
});

describe('resolveContinueAmud', () => {
  it('opens amud b when amud a is marked partial and amud b is available', () => {
    expect(resolveContinueAmud(MASECHET, 2, 'a', 'a')).toBe('b');
  });

  it('keeps fallback amud when amud b is not available on the last daf', () => {
    expect(resolveContinueAmud(MASECHET, 64, 'a', 'a')).toBe('a');
  });

  it('returns fallback amud for partial b or null', () => {
    expect(resolveContinueAmud(MASECHET, 2, 'b', 'a')).toBe('a');
    expect(resolveContinueAmud(MASECHET, 2, null, 'a')).toBe('a');
    expect(resolveContinueAmud(MASECHET, 2, null, 'b')).toBe('b');
  });
});
