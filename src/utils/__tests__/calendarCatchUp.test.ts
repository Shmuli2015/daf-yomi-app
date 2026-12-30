import { resolveCalendarCatchUpEndDate } from '../calendarCatchUp';
import { getDateStr } from '../dafYomi';

describe('resolveCalendarCatchUpEndDate', () => {
  const today = new Date(2026, 11, 30, 12);

  it('uses yesterday when the selected day is today in daf yomi mode', () => {
    const endDate = resolveCalendarCatchUpEndDate({
      selectedDate: today,
      today,
      isPersonalOnly: false,
    });
    expect(getDateStr(endDate)).toBe('2026-12-29');
  });

  it('keeps a past selected day as the inclusive end date', () => {
    const selectedDate = new Date(2026, 11, 28, 12);
    const endDate = resolveCalendarCatchUpEndDate({
      selectedDate,
      today,
      isPersonalOnly: false,
    });
    expect(getDateStr(endDate)).toBe('2026-12-28');
  });

  it('keeps a future selected day so catch-up stays hidden', () => {
    const selectedDate = new Date(2026, 11, 31, 12);
    const endDate = resolveCalendarCatchUpEndDate({
      selectedDate,
      today,
      isPersonalOnly: false,
    });
    expect(getDateStr(endDate)).toBe('2026-12-31');
  });

  it('uses the previous personal study day when today is selected', () => {
    const endDate = resolveCalendarCatchUpEndDate({
      selectedDate: today,
      today,
      isPersonalOnly: true,
      personalStudyDays: 'sunToThu',
    });
    expect(getDateStr(endDate)).toBe('2026-12-29');
  });

  it('skips a personal rest day when today is selected', () => {
    const saturday = new Date(2026, 11, 26, 12);
    const endDate = resolveCalendarCatchUpEndDate({
      selectedDate: saturday,
      today: saturday,
      isPersonalOnly: true,
      personalStudyDays: 'sunToThu',
    });
    expect(getDateStr(endDate)).toBe('2026-12-24');
  });
});
