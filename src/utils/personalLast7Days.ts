import { subDays } from 'date-fns';
import type { PersonalDailyGoalRecord } from '../db/types';
import { getDateStr } from './dafYomi';
import type { Last7DayRecord } from './last7Days';
import type { PersonalStudyDays } from './personalPaceConfig';
import { isPersonalStudyDay } from './personalStudyDays';

const DAYS_HE = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'] as const;

function statusForDay(
  goal: PersonalDailyGoalRecord | undefined,
  studyDays: PersonalStudyDays,
  date: Date,
): string {
  if (goal?.status === 'done') return 'learned';
  if (goal?.status === 'partial') return 'partial';
  if (!isPersonalStudyDay(studyDays, date)) return 'rest';
  return 'missed';
}

export function buildPersonalLast7Days(
  goals: PersonalDailyGoalRecord[],
  today: Date,
  studyDays: PersonalStudyDays,
): Last7DayRecord[] {
  const byDate = new Map(goals.map((goal) => [goal.date, goal]));
  const todayStr = getDateStr(today);

  return Array.from({ length: 7 }).map((_, index) => {
    const date = subDays(today, 6 - index);
    const dateStr = getDateStr(date);
    return {
      date,
      dateStr,
      status: statusForDay(byDate.get(dateStr), studyDays, date),
      dayName: DAYS_HE[date.getDay()],
      dayNameHe: DAYS_HE[date.getDay()],
      isToday: dateStr === todayStr,
    };
  });
}
