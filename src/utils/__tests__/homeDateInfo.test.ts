import { getHomeDateInfo } from '../homeDateInfo';

describe('homeDateInfo', () => {
  it('returns Hebrew date, weekday with secular date, and Chanukah day 4 for 28 Kislev 5787', () => {
    const info = getHomeDateInfo(new Date(2026, 11, 8, 12, 0, 0));
    expect(info.hebrewDateStr.replace(/[\u0591-\u05C7]/g, '')).toContain('כ״ח כסלו');
    expect(info.gregorianDateStr).toBe('יום שלישי · 08/12/2026');
    expect(info.eventName).toBe('ד׳ דחנוכה');
  });

  it('omits eventName on a regular weekday', () => {
    const info = getHomeDateInfo(new Date(2026, 11, 14, 12, 0, 0));
    expect(info.gregorianDateStr).toBe('יום שני · 14/12/2026');
    expect(info.eventName).toBeUndefined();
  });
});
