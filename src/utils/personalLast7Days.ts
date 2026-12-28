import { subDays } from 'date-fns';
import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../db/types';
import { getDateStr } from './dafYomi';
import type { Last7DayRecord } from './last7Days';
import { resolvePersonalDayGoal } from './personalGoalHistory';
import type { PersonalPaceConfig } from './personalPaceConfig';
import { isPersonalStudyDay } from './personalStudyDays';

const DAYS_HE = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'] as const;

function statusForDay(params: {
  date: Date;
  todayStr: string;
  masechet: string | null;
  config: PersonalPaceConfig;
  records: PersonalTrackRecord[];
  goals: PersonalDailyGoalRecord[];
}): string {
  const { date, todayStr, masechet, config, records, goals } = params;
  if (!isPersonalStudyDay(config.studyDays, date)) return 'rest';
  if (!masechet) return 'missed';

  const resolved = resolvePersonalDayGoal({
    dateStr: getDateStr(date),
    masechet,
    config,
    records,
    goals,
    todayStr,
  });
  if (resolved?.status === 'done') return 'learned';
  if (resolved?.status === 'partial') return 'partial';
  return 'missed';
}

export function buildPersonalLast7Days(
  goals: PersonalDailyGoalRecord[],
  today: Date,
  config: PersonalPaceConfig,
  records: PersonalTrackRecord[] = [],
  masechet: string | null = null,
): Last7DayRecord[] {
  const todayStr = getDateStr(today);

  return Array.from({ length: 7 }).map((_, index) => {
    const date = subDays(today, 6 - index);
    const dateStr = getDateStr(date);
    return {
      date,
      dateStr,
      status: statusForDay({
        date,
        todayStr,
        masechet,
        config,
        records,
        goals,
      }),
      dayName: DAYS_HE[date.getDay()],
      dayNameHe: DAYS_HE[date.getDay()],
      isToday: dateStr === todayStr,
    };
  });
}
