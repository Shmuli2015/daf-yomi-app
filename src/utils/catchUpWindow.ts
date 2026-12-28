import { HDate } from '@hebcal/core';
import { addDays, subDays } from 'date-fns';
import { getDateStr } from './dafYomi';

export const CATCH_UP_LOOKBACK_DAYS = 60;

export type CatchUpDateRange = {
  start: Date;
  end: Date;
};

type HistoryRecordLike = {
  status?: string | null;
};

export function atLocalNoon(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
}

export function parseDateStr(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function eachDateInclusive(start: Date, end: Date): Date[] {
  const dates: Date[] = [];
  let cursor = atLocalNoon(start);
  const lastStr = getDateStr(end);
  while (getDateStr(cursor) <= lastStr) {
    dates.push(cursor);
    cursor = atLocalNoon(addDays(cursor, 1));
  }
  return dates;
}

export function formatCatchUpHebDate(date: Date): string {
  return new HDate(date).renderGematriya().replace(/[\u0591-\u05C7]/g, '');
}

export function findEarliestStudyDateStr(
  records: Map<string, HistoryRecordLike> | Iterable<HistoryRecordLike & { date: string }>,
): string | null {
  let earliest: string | null = null;
  const entries =
    records instanceof Map
      ? Array.from(records.entries()).map(([date, record]) => ({ date, status: record.status }))
      : Array.from(records);

  for (const record of entries) {
    if (record.status !== 'learned' && record.status !== 'partial') continue;
    if (!earliest || record.date < earliest) earliest = record.date;
  }
  return earliest;
}

export function hebrewMonthStart(date: Date): Date {
  const hdate = new HDate(date);
  return atLocalNoon(new HDate(1, hdate.getMonth(), hdate.getFullYear()).greg());
}

export function resolveCatchUpDateRange(params: {
  endDate: Date;
  today: Date;
  earliestHistoryDateStr: string | null;
  fallbackToHebrewMonth: boolean;
}): CatchUpDateRange | null {
  const today = atLocalNoon(params.today);
  const requestedEnd = atLocalNoon(params.endDate);
  if (getDateStr(requestedEnd) > getDateStr(today)) return null;

  const end = requestedEnd;
  let start: Date;

  if (params.earliestHistoryDateStr) {
    const lookbackStart = atLocalNoon(subDays(end, CATCH_UP_LOOKBACK_DAYS - 1));
    const historyStart = parseDateStr(params.earliestHistoryDateStr);
    start = getDateStr(lookbackStart) > getDateStr(historyStart) ? lookbackStart : historyStart;
  } else if (params.fallbackToHebrewMonth) {
    start = hebrewMonthStart(end);
  } else {
    return null;
  }

  if (getDateStr(start) > getDateStr(end)) return null;
  return { start, end };
}
