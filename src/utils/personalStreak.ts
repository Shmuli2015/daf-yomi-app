import type { PersonalDailyGoalRecord } from '../db/types';
import { getDateStr } from './dafYomi';
import type { PersonalStudyDays } from './personalPaceConfig';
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
  studyDays: PersonalStudyDays,
): number {
  if (goals.length === 0) return 0;

  const statusByDate = new Map(goals.map((goal) => [goal.date, goal.status]));
  const earliestDate = goals.reduce(
    (earliest, goal) => (goal.date < earliest ? goal.date : earliest),
    goals[0].date,
  );

  let streak = 0;
  let cursor = parseDateStr(todayStr);
  if (Number.isNaN(cursor.getTime())) return 0;

  for (;;) {
    const cursorStr = getDateStr(cursor);
    if (cursorStr < earliestDate) break;

    if (isPersonalStudyDay(studyDays, cursor)) {
      const status = statusByDate.get(cursorStr);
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
