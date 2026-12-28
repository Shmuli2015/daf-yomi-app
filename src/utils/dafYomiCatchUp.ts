import { getStudyStatus, getStopPoint, type StatusRecordLike } from './dafStatus';
import { getDafByDate, getDateStr } from './dafYomi';
import {
  eachDateInclusive,
  findEarliestStudyDateStr,
  formatCatchUpHebDate,
  resolveCatchUpDateRange,
} from './catchUpWindow';
import type { CatchUpItem } from './catchUpTypes';

function partialBadge(record: StatusRecordLike | undefined): string {
  return getStopPoint(record) ? 'נקודת עצירה' : 'חצי דף';
}

export function listDafYomiCatchUpItems(params: {
  recordByDate: Map<string, StatusRecordLike>;
  endDate: Date;
  today: Date;
  fallbackToHebrewMonth: boolean;
}): CatchUpItem[] {
  const earliestHistoryDateStr = findEarliestStudyDateStr(params.recordByDate);
  const range = resolveCatchUpDateRange({
    endDate: params.endDate,
    today: params.today,
    earliestHistoryDateStr,
    fallbackToHebrewMonth: params.fallbackToHebrewMonth,
  });
  if (!range) return [];

  const items: CatchUpItem[] = [];
  for (const date of eachDateInclusive(range.start, range.end)) {
    const dateStr = getDateStr(date);
    const record = params.recordByDate.get(dateStr);
    const status = getStudyStatus(record);
    if (status === 'learned') continue;

    const info = getDafByDate(date);
    const kind = status === 'partial' ? 'partial' : 'unlearned';
    items.push({
      dateStr,
      masechet: info.masechet,
      daf: info.daf,
      hebDateStr: formatCatchUpHebDate(date),
      kind,
      badge: kind === 'partial' ? partialBadge(record) : 'לא נלמד',
    });
  }
  return items;
}
