import { daysUntilNextStudyDay, isPersonalStudyDay } from '../personalStudyDays';

const SUNDAY = new Date(2026, 11, 6, 12);
const THURSDAY = new Date(2026, 11, 10, 12);
const FRIDAY = new Date(2026, 11, 11, 12);
const SATURDAY = new Date(2026, 11, 12, 12);

describe('isPersonalStudyDay', () => {
  it('counts every day when studying every day', () => {
    [SUNDAY, THURSDAY, FRIDAY, SATURDAY].forEach((date) => {
      expect(isPersonalStudyDay('everyDay', date)).toBe(true);
    });
  });

  it('counts only sunday through thursday for sunToThu', () => {
    expect(isPersonalStudyDay('sunToThu', SUNDAY)).toBe(true);
    expect(isPersonalStudyDay('sunToThu', THURSDAY)).toBe(true);
    expect(isPersonalStudyDay('sunToThu', FRIDAY)).toBe(false);
    expect(isPersonalStudyDay('sunToThu', SATURDAY)).toBe(false);
  });
});

describe('daysUntilNextStudyDay', () => {
  it('returns 1 when studying every day', () => {
    expect(daysUntilNextStudyDay('everyDay', FRIDAY)).toBe(1);
  });

  it('skips friday and saturday after thursday', () => {
    expect(daysUntilNextStudyDay('sunToThu', THURSDAY)).toBe(3);
  });

  it('skips saturday after friday', () => {
    expect(daysUntilNextStudyDay('sunToThu', FRIDAY)).toBe(2);
  });

  it('returns 1 on saturday before sunday', () => {
    expect(daysUntilNextStudyDay('sunToThu', SATURDAY)).toBe(1);
  });

  it('returns 1 between two consecutive study days', () => {
    expect(daysUntilNextStudyDay('sunToThu', SUNDAY)).toBe(1);
  });
});
