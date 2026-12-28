import { promotePinnedPersonalMasechet } from '../pinnedPersonalMasechtot';
import { resolvePersonalAmudUnmark } from '../personalAmudProgress';
import { formatNextStudyDayLabel, formatPersonalPaceLabel, formatPersonalTargetLabel } from '../personalLabels';
import { buildPersonalLast7Days } from '../personalLast7Days';
import { getReminderTrackFromData, isReminderDayAllowed } from '../personalReminders';

describe('promotePinnedPersonalMasechet', () => {
  it('moves an existing masechet to the front', () => {
    expect(promotePinnedPersonalMasechet(['Berachot', 'Shabbat'], 'Shabbat')).toEqual([
      'Shabbat',
      'Berachot',
    ]);
  });

  it('adds a new masechet first', () => {
    expect(promotePinnedPersonalMasechet(['Berachot'], 'Pesachim')).toEqual(['Pesachim', 'Berachot']);
  });
});

describe('resolvePersonalAmudUnmark', () => {
  it('turns a learned daf into the other amud partial', () => {
    expect(
      resolvePersonalAmudUnmark({ existing: { status: 'learned', amud: null }, amud: 'a' }),
    ).toEqual({ status: 'partial', amud: 'b' });
  });

  it('clears a partial on the same amud', () => {
    expect(
      resolvePersonalAmudUnmark({ existing: { status: 'partial', amud: 'a' }, amud: 'a' }),
    ).toEqual({ status: 'none', amud: null });
  });

  it('keeps a partial on the other amud', () => {
    expect(
      resolvePersonalAmudUnmark({ existing: { status: 'partial', amud: 'b' }, amud: 'a' }),
    ).toEqual({ status: 'partial', amud: 'b' });
  });
});

describe('personal labels', () => {
  it('formats targets and pace', () => {
    expect(formatPersonalTargetLabel({ dafNum: 12, amud: null })).toBe('דף י"ב');
    expect(formatPersonalTargetLabel({ dafNum: 12, amud: 'b' })).toBe('דף י"ב עמוד ב׳');
    expect(formatPersonalPaceLabel({ unit: 'amud', studyDays: 'sunToThu' })).toBe(
      'עמוד ליום, ראשון עד חמישי',
    );
  });

  it('names the next study day', () => {
    const friday = new Date(2026, 10, 27, 12);
    expect(formatNextStudyDayLabel(friday, 2)).toBe('ביום ראשון');
    expect(formatNextStudyDayLabel(friday, 1)).toBe('מחר');
  });
});

describe('buildPersonalLast7Days', () => {
  it('marks done, partial, rest and missed days', () => {
    const today = new Date(2026, 10, 29, 12);
    const goals = [
      { date: '2026-11-29', masechet: 'Berachot', unit: 'daf' as const, daf_num: 2, amud: null, status: 'done' as const, completedAt: 'x' },
      { date: '2026-11-26', masechet: 'Berachot', unit: 'daf' as const, daf_num: 3, amud: null, status: 'partial' as const, completedAt: null },
    ];
    const days = buildPersonalLast7Days(
      goals,
      today,
      { unit: 'daf', studyDays: 'sunToThu' },
      [
        { masechet: 'Berachot', daf_num: 2, status: 'learned', amud: null, stop_point: null, learnedAt: '2026-11-29' },
        { masechet: 'Berachot', daf_num: 3, status: 'partial', amud: 'a', stop_point: null, learnedAt: '2026-11-26' },
      ],
      'Berachot',
    );
    expect(days).toHaveLength(7);
    expect(days[6].status).toBe('learned');
    expect(days[6].isToday).toBe(true);
    expect(days[3].status).toBe('partial');
    expect(days[5].status).toBe('rest');
    expect(days[4].status).toBe('rest');
    expect(days[2].status).toBe('missed');
  });

  it('marks a previously partial day as learned after the daf is completed', () => {
    const today = new Date(2026, 10, 29, 12);
    const goals = [
      { date: '2026-11-26', masechet: 'Berachot', unit: 'daf' as const, daf_num: 2, amud: null, status: 'partial' as const, completedAt: null },
      { date: '2026-11-29', masechet: 'Berachot', unit: 'daf' as const, daf_num: 2, amud: null, status: 'done' as const, completedAt: 'x' },
    ];
    const days = buildPersonalLast7Days(
      goals,
      today,
      { unit: 'daf', studyDays: 'everyDay' },
      [{ masechet: 'Berachot', daf_num: 2, status: 'learned', amud: null, stop_point: null, learnedAt: '2026-11-29' }],
      'Berachot',
    );
    expect(days[3].status).toBe('learned');
    expect(days[6].status).toBe('learned');
  });
});

describe('personal reminders', () => {
  it('reads the track from payload data', () => {
    expect(getReminderTrackFromData({ track: 'personal' })).toBe('personal');
    expect(getReminderTrackFromData(JSON.stringify({ track: 'personal' }))).toBe('personal');
    expect(getReminderTrackFromData({ masechetEn: 'Berachot' })).toBe('dafYomi');
    expect(getReminderTrackFromData('not json')).toBe('dafYomi');
  });

  it('allows every day for dafYomi mode', () => {
    expect(isReminderDayAllowed({}, new Date(2026, 10, 27, 12))).toBe(true);
  });

  it('skips off days and missing masechet in personal mode', () => {
    const settings = {
      study_focus_mode: 'personalOnly',
      personal_pace_config: JSON.stringify({ unit: 'daf', studyDays: 'sunToThu' }),
      pinned_personal_masechtot: JSON.stringify(['Berachot']),
    };
    expect(isReminderDayAllowed(settings, new Date(2026, 10, 27, 12))).toBe(false);
    expect(isReminderDayAllowed(settings, new Date(2026, 10, 29, 12))).toBe(true);
    expect(
      isReminderDayAllowed({ ...settings, pinned_personal_masechtot: '[]' }, new Date(2026, 10, 29, 12)),
    ).toBe(false);
  });
});
