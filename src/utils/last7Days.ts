import { format, subDays } from "date-fns";
import { getDateStr } from "./dafYomi";

const DAYS_HE = ["א", "ב", "ג", "ד", "ה", "ו", "ש"] as const;

export type Last7DayRecord = {
  date: Date;
  dateStr: string;
  status: string;
  dayName: string;
  dayNameHe: string;
  isToday: boolean;
};

export function buildRecentHistoryKeyFromMap(
  recordByDate: ReadonlyMap<string, { status?: string | null }>,
  today: Date = new Date(),
): string {
  const parts: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    const dateStr = getDateStr(subDays(today, i));
    parts.push(`${dateStr}:${recordByDate.get(dateStr)?.status ?? ""}`);
  }
  return parts.join("|");
}

export function buildLast7DaysFromMap(
  recordByDate: ReadonlyMap<string, { date: string; status?: string }>,
  today: Date,
): Last7DayRecord[] {
  const todayDateStr = getDateStr(today);
  const result: Last7DayRecord[] = [];
  for (let i = 0; i < 7; i += 1) {
    const d = subDays(today, 6 - i);
    const dateStr = getDateStr(d);
    const record = recordByDate.get(dateStr);
    result.push({
      date: d,
      dateStr,
      status: record?.status || "missed",
      dayName: format(d, "EEEEEE"),
      dayNameHe: DAYS_HE[d.getDay()],
      isToday: dateStr === todayDateStr,
    });
  }
  return result;
}

export function buildRecentHistoryKey(
  history: Array<{ date: string; status?: string | null }>,
  today: Date = new Date(),
): string {
  const dates: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    dates.push(getDateStr(subDays(today, i)));
  }
  const needed = new Set(dates);
  const byDate = new Map<string, string>();
  for (const record of history) {
    if (needed.has(record.date)) {
      byDate.set(record.date, record.status ?? "");
      if (byDate.size === needed.size) break;
    }
  }
  return dates.map((dateStr) => `${dateStr}:${byDate.get(dateStr) ?? ""}`).join("|");
}

export function buildLast7Days(
  history: Array<{ date: string; status?: string }>,
  today: Date,
): Last7DayRecord[] {
  const todayDateStr = getDateStr(today);
  const historyMap = new Map<string, { date: string; status?: string }>();
  const targetDates = new Set<string>();
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(today, 6 - i);
    const dateStr = getDateStr(d);
    targetDates.add(dateStr);
    return { d, dateStr };
  });

  for (const r of history) {
    if (targetDates.has(r.date)) {
      historyMap.set(r.date, r);
      if (historyMap.size === targetDates.size) break;
    }
  }

  return days.map(({ d, dateStr }) => {
    const record = historyMap.get(dateStr);
    return {
      date: d,
      dateStr,
      status: record?.status || "missed",
      dayName: format(d, "EEEEEE"),
      dayNameHe: DAYS_HE[d.getDay()],
      isToday: dateStr === todayDateStr,
    };
  });
}
