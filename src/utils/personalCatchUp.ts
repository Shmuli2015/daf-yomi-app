import { addDays } from 'date-fns';
import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../db/types';
import { getDateStr } from './dafYomi';
import { formatPersonalTargetLabel, getMasechetHeByEn } from './personalLabels';
import type { PersonalPaceConfig } from './personalPaceConfig';
import { isPersonalStudyDay } from './personalStudyDays';
import {
  findEarliestPersonalGoalDateStr,
  resolvePersonalDayGoal,
} from './personalGoalHistory';
import {
  atLocalNoon,
  eachDateInclusive,
  formatCatchUpHebDate,
  parseDateStr,
  resolveCatchUpDateRange,
} from './catchUpWindow';
import type { CatchUpItem } from './catchUpTypes';

export { findEarliestPersonalGoalDateStr };

function recordForDaf(
  records: PersonalTrackRecord[],
  masechet: string,
  dafNum: number,
): PersonalTrackRecord | undefined {
  return records.find((record) => record.masechet === masechet && record.daf_num === dafNum);
}

function goalBadge(status: PersonalDailyGoalRecord['status'], record: PersonalTrackRecord | undefined): string {
  if (status !== 'partial') return 'לא נלמד';
  return record?.stop_point?.trim() ? 'נקודת עצירה' : 'חצי דף';
}

function toCatchUpItem(params: {
  date: Date;
  masechet: string;
  target: { dafNum: number; amud: 'a' | 'b' | null };
  unit: PersonalPaceConfig['unit'];
  kind: CatchUpItem['kind'];
  badge: string;
}): CatchUpItem {
  return {
    dateStr: getDateStr(params.date),
    masechet: getMasechetHeByEn(params.masechet),
    daf: formatPersonalTargetLabel(params.target),
    hebDateStr: formatCatchUpHebDate(params.date),
    kind: params.kind,
    badge: params.badge,
    masechetEn: params.masechet,
    dafNum: params.target.dafNum,
    amud: params.target.amud,
    unit: params.unit,
  };
}

export function listPersonalCatchUpItems(params: {
  masechet: string | null;
  config: PersonalPaceConfig;
  records: PersonalTrackRecord[];
  goals: PersonalDailyGoalRecord[];
  endDate: Date;
  today: Date;
}): CatchUpItem[] {
  const { masechet, config, records, goals, today } = params;
  if (!masechet) return [];

  const earliestHistoryDateStr = findEarliestPersonalGoalDateStr(goals, masechet);
  const range = resolveCatchUpDateRange({
    endDate: params.endDate,
    today,
    earliestHistoryDateStr,
    fallbackToHebrewMonth: false,
  });
  if (!range || !earliestHistoryDateStr) return [];

  const todayStr = getDateStr(today);
  const itemsByDate = new Map<string, CatchUpItem>();
  const walkStart = parseDateStr(earliestHistoryDateStr);
  const walkEnd = atLocalNoon(range.end);

  for (const date of eachDateInclusive(walkStart, walkEnd)) {
    const dateStr = getDateStr(date);
    if (dateStr > todayStr) continue;
    if (!isPersonalStudyDay(config.studyDays, date)) continue;
    if (dateStr < getDateStr(range.start) || dateStr > getDateStr(range.end)) continue;

    const resolved = resolvePersonalDayGoal({
      dateStr,
      masechet,
      config,
      records,
      goals,
      todayStr,
    });
    if (!resolved || resolved.status === 'done') continue;

    const record = recordForDaf(records, resolved.masechet, resolved.target.dafNum);
    itemsByDate.set(
      dateStr,
      toCatchUpItem({
        date,
        masechet: resolved.masechet,
        target: resolved.target,
        unit: resolved.unit,
        kind: resolved.status === 'partial' ? 'partial' : 'unlearned',
        badge: goalBadge(resolved.status, record),
      }),
    );
  }

  return eachDateInclusive(range.start, range.end)
    .map((date) => itemsByDate.get(getDateStr(date)))
    .filter((item): item is CatchUpItem => Boolean(item));
}

export function previousPersonalStudyDate(today: Date, studyDays: PersonalPaceConfig['studyDays']): Date {
  let cursor = atLocalNoon(addDays(today, -1));
  for (let i = 0; i < 7; i += 1) {
    if (isPersonalStudyDay(studyDays, cursor)) return cursor;
    cursor = atLocalNoon(addDays(cursor, -1));
  }
  return atLocalNoon(addDays(today, -1));
}
