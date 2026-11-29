import { resolvePersonalAmudProgress } from '../personalAmudProgress';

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
