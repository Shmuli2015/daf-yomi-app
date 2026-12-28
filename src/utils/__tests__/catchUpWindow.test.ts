import { HDate } from '@hebcal/core';
import {
  CATCH_UP_LOOKBACK_DAYS,
  findEarliestStudyDateStr,
  hebrewMonthStart,
  resolveCatchUpDateRange,
} from '../catchUpWindow';
import { getDateStr } from '../dafYomi';

describe('findEarliestStudyDateStr', () => {
  it('returns the earliest learned or partial date', () => {
    const records = new Map([
      ['2026-12-10', { status: 'missed' }],
      ['2026-12-12', { status: 'partial' }],
      ['2026-12-08', { status: 'learned' }],
    ]);
    expect(findEarliestStudyDateStr(records)).toBe('2026-12-08');
  });

  it('returns null when there is no learned or partial history', () => {
    expect(findEarliestStudyDateStr(new Map([['2026-12-10', { status: 'missed' }]]))).toBeNull();
  });
});

describe('resolveCatchUpDateRange', () => {
  const today = new Date(2026, 11, 28, 12);

  it('returns null for a future end date', () => {
    expect(
      resolveCatchUpDateRange({
        endDate: new Date(2026, 11, 29, 12),
        today,
        earliestHistoryDateStr: '2026-12-01',
        fallbackToHebrewMonth: true,
      }),
    ).toBeNull();
  });

  it('looks back 60 days and clamps to the first study date', () => {
    const range = resolveCatchUpDateRange({
      endDate: today,
      today,
      earliestHistoryDateStr: '2026-12-20',
      fallbackToHebrewMonth: true,
    });
    expect(range).not.toBeNull();
    expect(getDateStr(range!.start)).toBe('2026-12-20');
    expect(getDateStr(range!.end)).toBe('2026-12-28');
  });

  it('uses a 60-day lookback when history started earlier', () => {
    const range = resolveCatchUpDateRange({
      endDate: today,
      today,
      earliestHistoryDateStr: '2026-01-01',
      fallbackToHebrewMonth: true,
    });
    const expectedStart = new Date(2026, 11, 28 - (CATCH_UP_LOOKBACK_DAYS - 1), 12);
    expect(getDateStr(range!.start)).toBe(getDateStr(expectedStart));
  });

  it('falls back to the Hebrew month start when there is no history', () => {
    const range = resolveCatchUpDateRange({
      endDate: today,
      today,
      earliestHistoryDateStr: null,
      fallbackToHebrewMonth: true,
    });
    expect(getDateStr(range!.start)).toBe(getDateStr(hebrewMonthStart(today)));
    expect(new HDate(range!.start).getDate()).toBe(1);
  });

  it('returns null without history when Hebrew month fallback is off', () => {
    expect(
      resolveCatchUpDateRange({
        endDate: today,
        today,
        earliestHistoryDateStr: null,
        fallbackToHebrewMonth: false,
      }),
    ).toBeNull();
  });
});
