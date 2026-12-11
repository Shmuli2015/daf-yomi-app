import {
  buildPersonalReminderContent,
  getPrimaryPersonalMasechet,
  getReminderTrackFromData,
  isReminderDayAllowed,
  type ReminderSettings,
} from '../personalReminders';

const SUNDAY = new Date(2026, 11, 6, 12);
const FRIDAY = new Date(2026, 11, 11, 12);

const personalOnlySettings = (overrides: Partial<ReminderSettings> = {}): ReminderSettings => ({
  study_focus_mode: 'personalOnly',
  pinned_personal_masechtot: JSON.stringify(['Berakhot', 'Shabbat']),
  ...overrides,
});

describe('getReminderTrackFromData', () => {
  it('detects the personal track from an object', () => {
    expect(getReminderTrackFromData({ track: 'personal' })).toBe('personal');
  });

  it('detects the personal track from a json string', () => {
    expect(getReminderTrackFromData(JSON.stringify({ track: 'personal' }))).toBe('personal');
  });

  it.each([null, undefined, 5, {}, { track: 'dafYomi' }, 'not json', '[]', '"personal"'])(
    'falls back to dafYomi for %p',
    (value) => {
      expect(getReminderTrackFromData(value)).toBe('dafYomi');
    },
  );
});

describe('getPrimaryPersonalMasechet', () => {
  it('returns the first pinned masechet', () => {
    expect(getPrimaryPersonalMasechet(personalOnlySettings())).toBe('Berakhot');
  });

  it('falls back to the legacy active masechet', () => {
    expect(
      getPrimaryPersonalMasechet({
        pinned_personal_masechtot: null,
        active_personal_masechet: 'Pesachim',
      }),
    ).toBe('Pesachim');
  });

  it('returns null when nothing is pinned', () => {
    expect(getPrimaryPersonalMasechet({})).toBeNull();
  });
});

describe('isReminderDayAllowed', () => {
  it('always allows the daf yomi track', () => {
    expect(isReminderDayAllowed({}, FRIDAY)).toBe(true);
  });

  it('blocks personal only mode without a masechet', () => {
    expect(
      isReminderDayAllowed(personalOnlySettings({ pinned_personal_masechtot: null }), SUNDAY),
    ).toBe(false);
  });

  it('allows every day by default in personal only mode', () => {
    expect(isReminderDayAllowed(personalOnlySettings(), FRIDAY)).toBe(true);
  });

  it('skips friday when studying sunday through thursday', () => {
    const settings = personalOnlySettings({
      personal_pace_config: JSON.stringify({ unit: 'daf', studyDays: 'sunToThu' }),
    });
    expect(isReminderDayAllowed(settings, SUNDAY)).toBe(true);
    expect(isReminderDayAllowed(settings, FRIDAY)).toBe(false);
  });
});

describe('buildPersonalReminderContent', () => {
  it('builds personal reminder data without a masechet', () => {
    const content = buildPersonalReminderContent({}, SUNDAY, [], [], SUNDAY);
    expect(content.data).toMatchObject({
      track: 'personal',
      masechetEn: '',
      masechetHe: '',
      dafNum: 2,
      amud: 'a',
    });
    expect(content.title).toEqual(expect.any(String));
    expect(content.body).toEqual(expect.any(String));
  });

  it('carries the pinned masechet into the data', () => {
    const content = buildPersonalReminderContent(personalOnlySettings(), SUNDAY, [], [], SUNDAY);
    expect(content.data.track).toBe('personal');
    expect(content.data.masechetEn).toBe('Berakhot');
    expect(content.data.masechetHe).not.toBe('');
    expect(content.data.dafNum).toBeGreaterThanOrEqual(2);
  });
});
