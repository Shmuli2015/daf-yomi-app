export const SHAS_TOTAL_PAGES = 2711;
export const CYCLE_14_NUMBER = 14;
export const CYCLE_14_START_DATE = '2020-01-05';
const MS_PER_DAY = 86_400_000;

export interface DafYomiCycleInfo {
  cycleNumber: number;
  startDate: string;
  endDate: string;
  dayIndex: number;
}

function parseUtcDayMs(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function formatUtcDayMs(ms: number): string {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCycleInfoForDate(dateStr: string): DafYomiCycleInfo {
  const baseMs = parseUtcDayMs(CYCLE_14_START_DATE);
  const diffDays = Math.round((parseUtcDayMs(dateStr) - baseMs) / MS_PER_DAY);
  const cycleOffset = Math.floor(diffDays / SHAS_TOTAL_PAGES);
  const dayIndex = diffDays - cycleOffset * SHAS_TOTAL_PAGES;
  const cycleNumber = CYCLE_14_NUMBER + cycleOffset;
  const startMs = baseMs + cycleOffset * SHAS_TOTAL_PAGES * MS_PER_DAY;
  const endMs = startMs + (SHAS_TOTAL_PAGES - 1) * MS_PER_DAY;
  return {
    cycleNumber,
    startDate: formatUtcDayMs(startMs),
    endDate: formatUtcDayMs(endMs),
    dayIndex,
  };
}

const shiftedDateCache = new Map<number, Map<string, string>>();

export function shiftDateByCycle(dateStr: string, cycleNumber: number): string {
  const offsetDays = (cycleNumber - CYCLE_14_NUMBER) * SHAS_TOTAL_PAGES;
  if (offsetDays === 0) return dateStr;
  let cycleMap = shiftedDateCache.get(cycleNumber);
  if (!cycleMap) {
    cycleMap = new Map<string, string>();
    shiftedDateCache.set(cycleNumber, cycleMap);
  }
  const cached = cycleMap.get(dateStr);
  if (cached !== undefined) return cached;
  const shifted = formatUtcDayMs(parseUtcDayMs(dateStr) + offsetDays * MS_PER_DAY);
  cycleMap.set(dateStr, shifted);
  return shifted;
}

export function getCurrentDafYomiCycleNumber(todayDateStr: string): number {
  return getCycleInfoForDate(todayDateStr).cycleNumber;
}
