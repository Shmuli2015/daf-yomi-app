import type { DailyRecord, PersonalDailyGoalRecord } from '../../db/types';
import type { PersonalScheduleEntry } from '../personalSchedule';
import {
  getCompletedDafYomiDates,
  getCompletedPersonalGoalDates,
  isDateInReminderWindow,
  isReminderDateCompleted,
} from '../reminderCompletion';

function makeDailyRecord(date: string, status: DailyRecord['status']): DailyRecord {
  return {
    id: 1,
    date,
    masechet: 'ברכות',
    daf: "דף ב'",
    status,
    percentage: status === 'learned' ? 100 : status === 'partial' ? 50 : 0,
    amud: status === 'partial' ? 'a' : null,
    learnedAt: '2026-10-15T08:00:00.000Z',
  };
}

function makeGoal(date: string, status: PersonalDailyGoalRecord['status']): PersonalDailyGoalRecord {
  return {
    date,
    masechet: 'Berakhot',
    unit: 'daf',
    daf_num: 2,
    amud: null,
    status,
    completedAt: status === 'done' ? '2026-10-15T09:00:00.000Z' : null,
  };
}

describe('reminderCompletion', () => {
  it('collects only learned Daf Yomi dates and ignores partial or missed', () => {
    const records: DailyRecord[] = [
      makeDailyRecord('2026-10-15', 'learned'),
      makeDailyRecord('2026-10-16', 'partial'),
      makeDailyRecord('2026-10-17', 'missed'),
    ];

    const completed = getCompletedDafYomiDates(records);

    expect(isReminderDateCompleted('2026-10-15', { kind: 'dafYomi', completedDates: completed })).toBe(true);
    expect(isReminderDateCompleted('2026-10-16', { kind: 'dafYomi', completedDates: completed })).toBe(false);
    expect(isReminderDateCompleted('2026-10-17', { kind: 'dafYomi', completedDates: completed })).toBe(false);
    expect(isReminderDateCompleted('2026-10-18', { kind: 'dafYomi', completedDates: completed })).toBe(false);
  });

  it('treats personal goal done and schedule done as completed, while keeping partial and pending', () => {
    const completedGoalDates = getCompletedPersonalGoalDates([
      makeGoal('2026-10-15', 'done'),
      makeGoal('2026-10-16', 'partial'),
      makeGoal('2026-10-17', 'pending'),
    ]);
    const precomputedSchedule = new Map<string, PersonalScheduleEntry>([
      ['2026-10-18', { kind: 'done' }],
      [
        '2026-10-19',
        { kind: 'learn', masechet: 'Berakhot', target: { dafNum: 3, amud: null }, goalStatus: 'done' },
      ],
      [
        '2026-10-20',
        { kind: 'learn', masechet: 'Berakhot', target: { dafNum: 4, amud: null }, goalStatus: 'partial' },
      ],
    ]);
    const context = { kind: 'personal' as const, completedGoalDates, precomputedSchedule };

    expect(isReminderDateCompleted('2026-10-15', context)).toBe(true);
    expect(isReminderDateCompleted('2026-10-16', context)).toBe(false);
    expect(isReminderDateCompleted('2026-10-17', context)).toBe(false);
    expect(isReminderDateCompleted('2026-10-18', context)).toBe(true);
    expect(isReminderDateCompleted('2026-10-19', context)).toBe(true);
    expect(isReminderDateCompleted('2026-10-20', context)).toBe(false);
  });

  it('checks whether a date falls inside the reminder scheduling window', () => {
    expect(isDateInReminderWindow('2026-10-14', '2026-10-15', 30)).toBe(false);
    expect(isDateInReminderWindow('2026-10-15', '2026-10-15', 30)).toBe(true);
    expect(isDateInReminderWindow('2026-11-14', '2026-10-15', 30)).toBe(true);
    expect(isDateInReminderWindow('2026-11-15', '2026-10-15', 30)).toBe(false);
  });
});
