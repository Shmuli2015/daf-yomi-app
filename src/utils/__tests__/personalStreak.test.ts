import type { PersonalDailyGoalRecord, PersonalDailyGoalStatus, PersonalTrackRecord } from '../../db/types';
import { calculatePersonalStreak } from '../personalStreak';

const everyDay = { unit: 'daf' as const, studyDays: 'everyDay' as const };
const sunToThu = { unit: 'daf' as const, studyDays: 'sunToThu' as const };

function goal(
  date: string,
  status: PersonalDailyGoalStatus,
  dafNum = 2,
): PersonalDailyGoalRecord {
  return {
    date,
    masechet: 'Berachot',
    unit: 'daf',
    daf_num: dafNum,
    amud: null,
    status,
    completedAt: status === 'done' ? `${date}T08:00:00.000Z` : null,
  };
}

function learned(dafNum: number, learnedAt: string): PersonalTrackRecord {
  return {
    masechet: 'Berachot',
    daf_num: dafNum,
    status: 'learned',
    amud: null,
    stop_point: null,
    learnedAt,
  };
}

function partial(dafNum: number, learnedAt: string): PersonalTrackRecord {
  return {
    masechet: 'Berachot',
    daf_num: dafNum,
    status: 'partial',
    amud: 'a',
    stop_point: null,
    learnedAt,
  };
}

const SUNDAY = '2026-11-29';

describe('calculatePersonalStreak', () => {
  it('is zero without history', () => {
    expect(calculatePersonalStreak([], SUNDAY, everyDay, [], 'Berachot')).toBe(0);
  });

  it('counts today when done', () => {
    expect(
      calculatePersonalStreak(
        [goal(SUNDAY, 'done')],
        SUNDAY,
        everyDay,
        [learned(2, SUNDAY)],
        'Berachot',
      ),
    ).toBe(1);
  });

  it('does not break on a pending today', () => {
    const goals = [goal('2026-11-27', 'done', 2), goal('2026-11-28', 'done', 3), goal(SUNDAY, 'pending', 4)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        everyDay,
        [learned(2, '2026-11-27'), learned(3, '2026-11-28')],
        'Berachot',
      ),
    ).toBe(2);
  });

  it('does not break on a missing today', () => {
    const goals = [goal('2026-11-27', 'done', 2), goal('2026-11-28', 'done', 3)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        everyDay,
        [learned(2, '2026-11-27'), learned(3, '2026-11-28')],
        'Berachot',
      ),
    ).toBe(2);
  });

  it('breaks on a missing past day that is still unfinished', () => {
    const goals = [goal('2026-11-27', 'done', 2), goal(SUNDAY, 'pending', 3)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        everyDay,
        [learned(2, '2026-11-27')],
        'Berachot',
      ),
    ).toBe(0);
  });

  it('counts a missing past day after its daf was completed later', () => {
    const goals = [goal('2026-11-27', 'done', 2), goal(SUNDAY, 'done', 3)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        everyDay,
        [learned(2, '2026-11-27'), learned(3, SUNDAY)],
        'Berachot',
      ),
    ).toBe(3);
  });

  it('breaks on a pending past day', () => {
    const goals = [goal('2026-11-27', 'done', 2), goal('2026-11-28', 'pending', 3), goal(SUNDAY, 'done', 4)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        everyDay,
        [learned(2, '2026-11-27'), learned(4, SUNDAY)],
        'Berachot',
      ),
    ).toBe(1);
  });

  it('keeps the streak through a partial day without extending it', () => {
    const goals = [goal('2026-11-27', 'done', 2), goal('2026-11-28', 'partial', 3), goal(SUNDAY, 'done', 4)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        everyDay,
        [learned(2, '2026-11-27'), partial(3, '2026-11-28'), learned(4, SUNDAY)],
        'Berachot',
      ),
    ).toBe(2);
  });

  it('counts a previously partial day after the daf is completed', () => {
    const goals = [goal('2026-11-28', 'partial', 2), goal(SUNDAY, 'done', 2)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        everyDay,
        [learned(2, SUNDAY)],
        'Berachot',
      ),
    ).toBe(2);
  });

  it('keeps the streak through a partial today', () => {
    const goals = [goal('2026-11-28', 'done', 2), goal(SUNDAY, 'partial', 3)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        everyDay,
        [learned(2, '2026-11-28'), partial(3, SUNDAY)],
        'Berachot',
      ),
    ).toBe(1);
  });

  it('skips Friday and Saturday for sunToThu', () => {
    const goals = [goal('2026-11-25', 'done', 2), goal('2026-11-26', 'done', 3), goal(SUNDAY, 'pending', 4)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        sunToThu,
        [learned(2, '2026-11-25'), learned(3, '2026-11-26')],
        'Berachot',
      ),
    ).toBe(2);
    const withToday = [...goals.slice(0, 2), goal(SUNDAY, 'done', 4)];
    expect(
      calculatePersonalStreak(
        withToday,
        SUNDAY,
        sunToThu,
        [learned(2, '2026-11-25'), learned(3, '2026-11-26'), learned(4, SUNDAY)],
        'Berachot',
      ),
    ).toBe(3);
  });

  it('breaks on a missed Thursday for sunToThu', () => {
    const goals = [goal('2026-11-25', 'done', 2), goal(SUNDAY, 'pending', 3)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        sunToThu,
        [learned(2, '2026-11-25')],
        'Berachot',
      ),
    ).toBe(0);
  });

  it('breaks when a reconstructed Friday daf is still unfinished', () => {
    const goals = [goal('2026-11-26', 'done', 2), goal('2026-11-28', 'pending', 3), goal(SUNDAY, 'pending', 3)];
    expect(
      calculatePersonalStreak(
        goals,
        SUNDAY,
        everyDay,
        [learned(2, '2026-11-26')],
        'Berachot',
      ),
    ).toBe(0);
  });

  it('does not run past the earliest recorded day', () => {
    const goals = [goal(SUNDAY, 'done')];
    expect(
      calculatePersonalStreak(goals, SUNDAY, sunToThu, [learned(2, SUNDAY)], 'Berachot'),
    ).toBe(1);
  });

  it('is zero when every recorded day is after today', () => {
    expect(
      calculatePersonalStreak(
        [goal('2026-12-05', 'done')],
        SUNDAY,
        everyDay,
        [learned(2, '2026-12-05')],
        'Berachot',
      ),
    ).toBe(0);
  });
});
