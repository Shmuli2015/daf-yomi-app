import {
  DEFAULT_SCHEDULES,
  parseDaySchedulesJson,
  reminderModeFromSettings,
  resolveSchedulesForReminderMode,
  schedulesForReminderSettings,
  type DaySchedule,
} from '../reminderScheduleParse';

const allDisabled: DaySchedule[] = Array.from({ length: 7 }, () => ({
  enabled: false,
  hour: 9,
  minute: 0,
}));

const customSchedules: DaySchedule[] = Array.from({ length: 7 }, (_, index) => ({
  enabled: index === 2,
  hour: 20,
  minute: 15,
}));

describe('DEFAULT_SCHEDULES', () => {
  it('enables six days at 07:30 and leaves the last day off', () => {
    expect(DEFAULT_SCHEDULES).toHaveLength(7);
    expect(DEFAULT_SCHEDULES.filter((schedule) => schedule.enabled)).toHaveLength(6);
    expect(DEFAULT_SCHEDULES[6].enabled).toBe(false);
    expect(DEFAULT_SCHEDULES[0]).toMatchObject({ hour: 7, minute: 30 });
  });
});

describe('reminderModeFromSettings', () => {
  it('returns custom only for the custom value', () => {
    expect(reminderModeFromSettings('custom')).toBe('custom');
  });

  it.each([undefined, null, '', 'daily', 'other'])('falls back to daily for %p', (value) => {
    expect(reminderModeFromSettings(value)).toBe('daily');
  });
});

describe('parseDaySchedulesJson', () => {
  it('parses a valid seven day array', () => {
    expect(parseDaySchedulesJson(JSON.stringify(customSchedules))).toEqual(customSchedules);
  });

  it.each([undefined, null, '', 'not json', '{}', '[]', JSON.stringify(customSchedules.slice(0, 6))])(
    'returns the defaults for %p',
    (value) => {
      expect(parseDaySchedulesJson(value)).toBe(DEFAULT_SCHEDULES);
    },
  );
});

describe('resolveSchedulesForReminderMode', () => {
  it('returns defaults in custom mode when nothing is enabled', () => {
    expect(resolveSchedulesForReminderMode('custom', allDisabled)).toBe(DEFAULT_SCHEDULES);
  });

  it('keeps custom schedules when at least one day is enabled', () => {
    expect(resolveSchedulesForReminderMode('custom', customSchedules)).toBe(customSchedules);
  });

  it('keeps the schedules untouched in daily mode', () => {
    expect(resolveSchedulesForReminderMode('daily', allDisabled)).toBe(allDisabled);
  });
});

describe('schedulesForReminderSettings', () => {
  it('combines the parsed json and the resolved mode', () => {
    expect(schedulesForReminderSettings(JSON.stringify(customSchedules), 'custom')).toEqual(
      customSchedules,
    );
    expect(schedulesForReminderSettings(JSON.stringify(allDisabled), 'custom')).toBe(
      DEFAULT_SCHEDULES,
    );
    expect(schedulesForReminderSettings(null, null)).toBe(DEFAULT_SCHEDULES);
  });
});
