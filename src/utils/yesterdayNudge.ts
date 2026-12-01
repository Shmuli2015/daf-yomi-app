import { subDays } from 'date-fns';
import { getDateStr } from './dafYomi';

type HistoryLike = { date: string; status?: string | null };

export function shouldShowYesterdayNudge(
  history: HistoryLike[] | Map<string, HistoryLike>,
  today: Date,
): boolean {
  const yesterdayStr = getDateStr(subDays(today, 1));
  const dayBeforeStr = getDateStr(subDays(today, 2));
  const yesterdayStatus =
    history instanceof Map
      ? history.get(yesterdayStr)?.status
      : history.find((record) => record.date === yesterdayStr)?.status;
  if (yesterdayStatus === 'learned' || yesterdayStatus === 'partial') {
    return false;
  }
  const dayBeforeStatus =
    history instanceof Map
      ? history.get(dayBeforeStr)?.status
      : history.find((record) => record.date === dayBeforeStr)?.status;
  return dayBeforeStatus === 'learned' || dayBeforeStatus === 'partial';
}
