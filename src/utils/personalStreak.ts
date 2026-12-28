import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../db/types';
import { getDateStr } from './dafYomi';
import { findEarliestPersonalGoalDateStr, resolvePersonalDayGoal } from './personalGoalHistory';
import type { PersonalPaceConfig } from './personalPaceConfig';
import { isPersonalStudyDay } from './personalStudyDays';

function parseDateStr(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

function previousDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1, 12);
}

export function calculatePersonalStreak(
  goals: PersonalDailyGoalRecord[],
  todayStr: string,
  config: PersonalPaceConfig,
  records: PersonalTrackRecord[] = [],
  masechet: string | null = null,
): number {
  if (goals.length === 0) return 0;

  const earliestDate = findEarliestPersonalGoalDateStr(goals, masechet) ?? goals.reduce(
    (earliest, goal) => (goal.date < earliest ? goal.date : earliest),
    goals[0].date,
  );

  let streak = 0;
  let cursor = parseDateStr(todayStr);
  if (Number.isNaN(cursor.getTime())) return 0;

  for (;;) {
    const cursorStr = getDateStr(cursor);
    if (cursorStr < earliestDate) break;

    if (isPersonalStudyDay(config.studyDays, cursor)) {
      const resolved = masechet
        ? resolvePersonalDayGoal({
            dateStr: cursorStr,
            masechet,
            config,
            records,
            goals,
            todayStr,
          })
        : null;
      const status = resolved?.status ?? goals.find((goal) => goal.date === cursorStr)?.status;
      if (status === 'done') {
        streak += 1;
      } else if (status !== 'partial' && cursorStr !== todayStr) {
        break;
      }
    }

    cursor = previousDay(cursor);
  }

  return streak;
}
