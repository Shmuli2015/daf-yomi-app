import type { PersonalDailyGoalRecord, PersonalDailyGoalStatus } from '../../db/types';
import { calculatePersonalStreak } from '../personalStreak';

function goal(date: string, status: PersonalDailyGoalStatus): PersonalDailyGoalRecord {
  return {
    date,
    masechet: 'Berachot',
    unit: 'daf',
    daf_num: 2,
    amud: null,
    status,
    completedAt: status === 'done' ? `${date}T08:00:00.000Z` : null,
  };
}

const SUNDAY = '2026-11-29';

describe('calculatePersonalStreak', () => {
  it('is zero without history', () => {
    expect(calculatePersonalStreak([], SUNDAY, 'everyDay')).toBe(0);
  });

  it('counts today when done', () => {
    expect(calculatePersonalStreak([goal(SUNDAY, 'done')], SUNDAY, 'everyDay')).toBe(1);
  });

  it('does not break on a pending today', () => {
    const goals = [goal('2026-11-27', 'done'), goal('2026-11-28', 'done'), goal(SUNDAY, 'pending')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'everyDay')).toBe(2);
  });

  it('does not break on a missing today', () => {
    const goals = [goal('2026-11-27', 'done'), goal('2026-11-28', 'done')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'everyDay')).toBe(2);
  });

  it('breaks on a missing past day', () => {
    const goals = [goal('2026-11-27', 'done'), goal(SUNDAY, 'done')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'everyDay')).toBe(1);
  });

  it('breaks on a pending past day', () => {
    const goals = [goal('2026-11-27', 'done'), goal('2026-11-28', 'pending'), goal(SUNDAY, 'done')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'everyDay')).toBe(1);
  });

  it('keeps the streak through a partial day without extending it', () => {
    const goals = [goal('2026-11-27', 'done'), goal('2026-11-28', 'partial'), goal(SUNDAY, 'done')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'everyDay')).toBe(2);
  });

  it('keeps the streak through a partial today', () => {
    const goals = [goal('2026-11-28', 'done'), goal(SUNDAY, 'partial')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'everyDay')).toBe(1);
  });

  it('skips Friday and Saturday for sunToThu', () => {
    const goals = [goal('2026-11-25', 'done'), goal('2026-11-26', 'done'), goal(SUNDAY, 'pending')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'sunToThu')).toBe(2);
    const withToday = [...goals.slice(0, 2), goal(SUNDAY, 'done')];
    expect(calculatePersonalStreak(withToday, SUNDAY, 'sunToThu')).toBe(3);
  });

  it('breaks on a missed Thursday for sunToThu', () => {
    const goals = [goal('2026-11-25', 'done'), goal(SUNDAY, 'done')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'sunToThu')).toBe(1);
  });

  it('requires Friday and Saturday for everyDay', () => {
    const goals = [goal('2026-11-26', 'done'), goal('2026-11-28', 'done'), goal(SUNDAY, 'done')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'everyDay')).toBe(2);
  });

  it('does not run past the earliest recorded day', () => {
    const goals = [goal(SUNDAY, 'done')];
    expect(calculatePersonalStreak(goals, SUNDAY, 'sunToThu')).toBe(1);
  });

  it('is zero when every recorded day is after today', () => {
    expect(calculatePersonalStreak([goal('2026-12-05', 'done')], SUNDAY, 'everyDay')).toBe(0);
  });
});
