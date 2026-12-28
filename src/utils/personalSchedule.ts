import { addDays } from 'date-fns';
import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../db/types';
import { getDateStr } from './dafYomi';
import { numberToGematria } from '../data/shas';
import { formatPersonalTargetLabel } from './personalLabels';
import {
  deriveGoalStatus,
  findNextPersonalTarget,
  findNextPersonalTargetAsOf,
  listPersonalUnits,
  type PersonalGoalTarget,
} from './personalPace';
import type { PersonalPaceConfig } from './personalPaceConfig';
import { isPersonalStudyDay } from './personalStudyDays';

export type PersonalScheduleEntry =
  | { kind: 'off' }
  | { kind: 'empty' }
  | { kind: 'done' }
  | {
      kind: 'learn';
      masechet: string;
      target: PersonalGoalTarget;
      goalStatus: PersonalDailyGoalRecord['status'] | null;
    };

function unitIndex(units: PersonalGoalTarget[], target: PersonalGoalTarget): number {
  return units.findIndex((unit) => unit.dafNum === target.dafNum && unit.amud === target.amud);
}

function earliestGoalDateStr(goals: PersonalDailyGoalRecord[]): string | null {
  if (goals.length === 0) return null;
  return goals.reduce((earliest, goal) => (goal.date < earliest ? goal.date : earliest), goals[0].date);
}

function statusForTarget(
  masechet: string,
  unit: PersonalPaceConfig['unit'],
  target: PersonalGoalTarget,
  records: PersonalTrackRecord[],
): PersonalDailyGoalRecord['status'] {
  return deriveGoalStatus(
    {
      masechet,
      unit,
      daf_num: target.dafNum,
      amud: target.amud,
    },
    records,
  );
}

function learnEntry(
  masechet: string,
  unit: PersonalPaceConfig['unit'],
  target: PersonalGoalTarget,
  records: PersonalTrackRecord[],
): PersonalScheduleEntry {
  return {
    kind: 'learn',
    masechet,
    target,
    goalStatus: statusForTarget(masechet, unit, target, records),
  };
}

export function projectPersonalSchedule(params: {
  masechet: string | null;
  config: PersonalPaceConfig;
  records: PersonalTrackRecord[];
  goals?: PersonalDailyGoalRecord[];
  fromDate: Date;
  dayCount: number;
  todayStr?: string;
}): Map<string, PersonalScheduleEntry> {
  const {
    masechet,
    config,
    records,
    goals = [],
    fromDate,
    dayCount,
    todayStr = getDateStr(fromDate),
  } = params;
  const result = new Map<string, PersonalScheduleEntry>();

  if (!masechet || dayCount <= 0) return result;

  const units = listPersonalUnits(masechet, config.unit);
  const next = findNextPersonalTarget(masechet, config.unit, records);
  let cursor = next ? unitIndex(units, next) : units.length;
  if (cursor < 0) cursor = units.length;

  const masechetGoals = goals.filter((goal) => goal.masechet === masechet);
  const goalsByDate = new Map(masechetGoals.map((goal) => [goal.date, goal]));
  const earliestHistoryDateStr = earliestGoalDateStr(masechetGoals);
  const fromDateStr = getDateStr(fromDate);
  const lastDateStr = getDateStr(addDays(fromDate, dayCount - 1));
  let date = fromDate;

  while (getDateStr(date) <= lastDateStr) {
    const dateStr = getDateStr(date);
    const inRange = dateStr >= fromDateStr;

    if (!isPersonalStudyDay(config.studyDays, date)) {
      if (inRange) result.set(dateStr, { kind: 'off' });
      date = addDays(date, 1);
      continue;
    }

    const existingGoal = goalsByDate.get(dateStr);
    if (existingGoal) {
      const target: PersonalGoalTarget = {
        dafNum: existingGoal.daf_num,
        amud: existingGoal.amud,
      };
      if (inRange) {
        result.set(dateStr, learnEntry(masechet, existingGoal.unit, target, records));
      }
      if (dateStr >= todayStr) {
        const idx = unitIndex(units, target);
        if (idx >= cursor) cursor = idx + 1;
      }
      date = addDays(date, 1);
      continue;
    }

    if (dateStr < todayStr) {
      if (earliestHistoryDateStr && dateStr >= earliestHistoryDateStr) {
        const target = findNextPersonalTargetAsOf(masechet, config.unit, records, dateStr);
        if (inRange) {
          result.set(
            dateStr,
            target ? learnEntry(masechet, config.unit, target, records) : { kind: 'done' },
          );
        }
      } else if (inRange) {
        result.set(dateStr, { kind: 'empty' });
      }
      date = addDays(date, 1);
      continue;
    }

    if (cursor >= units.length) {
      if (inRange) result.set(dateStr, { kind: 'done' });
      date = addDays(date, 1);
      continue;
    }

    const target = units[cursor];
    cursor += 1;
    if (inRange) {
      result.set(dateStr, {
        kind: 'learn',
        masechet,
        target,
        goalStatus: null,
      });
    }
    date = addDays(date, 1);
  }

  return result;
}

export function getPersonalScheduleDafLabel(entry: PersonalScheduleEntry | undefined): string | undefined {
  if (entry?.kind !== 'learn') return undefined;
  const gem = numberToGematria(entry.target.dafNum);
  if (entry.target.amud === 'a') return `${gem} א`;
  if (entry.target.amud === 'b') return `${gem} ב`;
  return gem;
}

export function formatPersonalStudyDayLabel(
  masechetHe: string,
  target: PersonalGoalTarget,
): string {
  return `${masechetHe} ${formatPersonalTargetLabel(target)}`;
}

export function buildPersonalTrackRecordMap(
  records: PersonalTrackRecord[],
): Map<string, PersonalTrackRecord> {
  const map = new Map<string, PersonalTrackRecord>();
  for (let i = 0; i < records.length; i += 1) {
    const item = records[i];
    map.set(`${item.masechet}_${item.daf_num}`, item);
  }
  return map;
}

export function resolvePersonalCalendarDayState(
  entry: PersonalScheduleEntry | undefined,
  records: PersonalTrackRecord[] | Map<string, PersonalTrackRecord>,
): {
  learned: boolean;
  partial: boolean;
  partialAmud: 'a' | 'b' | null;
  dafLabel?: string;
} {
  if (entry?.kind !== 'learn') {
    return { learned: false, partial: false, partialAmud: null };
  }

  const dafLabel = getPersonalScheduleDafLabel(entry);
  const record = records instanceof Map
    ? records.get(`${entry.masechet}_${entry.target.dafNum}`)
    : records.find(
        (item) => item.masechet === entry.masechet && item.daf_num === entry.target.dafNum,
      );
  const status = deriveGoalStatus(
    {
      masechet: entry.masechet,
      unit: entry.target.amud ? 'amud' : 'daf',
      daf_num: entry.target.dafNum,
      amud: entry.target.amud,
    },
    record ? [record] : [],
  );

  if (status === 'done') {
    return { learned: true, partial: false, partialAmud: null, dafLabel };
  }
  if (status === 'partial') {
    return {
      learned: false,
      partial: true,
      partialAmud: record?.amud ?? entry.target.amud,
      dafLabel,
    };
  }
  return { learned: false, partial: false, partialAmud: null, dafLabel };
}
