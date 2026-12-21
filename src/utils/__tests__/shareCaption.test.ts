import { PLAY_STORE_APP_URL } from '../shareDownloadLink';
import {
  buildShareCaption,
  getDefaultShareText,
  SHARE_STORE_LINK_LABEL,
} from '../shareCaption';

describe('shareCaption', () => {
  it('builds default text for streak share', () => {
    const text = getDefaultShareText({
      variant: 'streak',
      streak: 14,
      hebrewDate: 'י״ג ניסן תשפ״ז',
    });
    expect(text).toContain('14 ימים ברצף');
    expect(text).toContain('י״ג ניסן תשפ״ז');
    expect(text).not.toContain('\u2014');
  });

  it('builds default text for shas share', () => {
    const text = getDefaultShareText({
      variant: 'shas',
      progress: 0.25,
      percentage: '25.0',
      learnedDafim: 678,
      completedMasechtot: 8,
    });
    expect(text).toContain('25.0%');
    expect(text).toContain('678 דפים');
    expect(text).toContain('8 מסכתות');
  });

  it('builds default text for upcoming masechet share', () => {
    const text = getDefaultShareText({
      variant: 'upcoming_masechet',
      masechetHe: 'ברכות',
      daysLeft: 0,
      startDateFormatted: 'יום ראשון',
      hebrewDate: 'א׳ טבת',
      status: 'starting_today',
    });
    expect(text).toContain('מסכת ברכות');
    expect(text).toContain('היום מתחילים');
  });

  it('builds default text for quote share with and without source', () => {
    const withSource = getDefaultShareText({
      variant: 'quote',
      text: 'תורה צוה לנו משה',
      sourceLabel: 'דברים לג',
    });
    expect(withSource).toBe('"תורה צוה לנו משה"\n(דברים לג)');

    const withoutSource = getDefaultShareText({
      variant: 'quote',
      text: 'תורה צוה לנו משה',
    });
    expect(withoutSource).toBe('"תורה צוה לנו משה"');
  });

  it('builds default text for personal masechet share', () => {
    const text = getDefaultShareText({
      variant: 'personal_masechet',
      masechetHe: 'בבא קמא',
      learnedCount: 30,
      totalPages: 118,
      percentage: '25.4',
      progress: 0.254,
    });
    expect(text).toContain('בבא קמא');
    expect(text).toContain('30 מתוך 118');
    expect(text).toContain('25.4%');
  });

  it('builds default text for siyum share', () => {
    const text = getDefaultShareText({
      variant: 'siyum',
      masechetHe: 'שבת',
      totalPages: 156,
    });
    expect(text).toContain('מסכת שבת');
    expect(text).toContain('156 דפי גמרא');
    expect(text).toContain('הדרן עלך');
  });

  it('handles all toggle combinations in buildShareCaption', () => {
    const data = {
      variant: 'siyum' as const,
      masechetHe: 'ברכות',
      totalPages: 63,
    };

    expect(
      buildShareCaption(data, { includeDefaultText: false, includeStoreLink: false }),
    ).toBeUndefined();

    expect(
      buildShareCaption(data, { includeDefaultText: true, includeStoreLink: false }),
    ).toBe(getDefaultShareText(data));

    expect(
      buildShareCaption(data, { includeDefaultText: false, includeStoreLink: true }),
    ).toBe(`${SHARE_STORE_LINK_LABEL}\n${PLAY_STORE_APP_URL}`);

    expect(
      buildShareCaption(data, { includeDefaultText: true, includeStoreLink: true }),
    ).toBe(`${getDefaultShareText(data)}\n\n${SHARE_STORE_LINK_LABEL}\n${PLAY_STORE_APP_URL}`);
  });
});
