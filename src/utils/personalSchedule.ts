import { addDays } from 'date-fns';
import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../db/types';
import { getDateStr } from './dafYomi';
import { numberToGematria } from '../data/shas';
import { formatPersonalTargetLabel } from './personalLabels';
import {
  findNextPersonalTarget,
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

  const goalsByDate = new Map(
    goals.filter((goal) => goal.masechet === masechet).map((goal) => [goal.date, goal]),
  );

  for (let offset = 0; offset < dayCount; offset += 1) {
    const date = addDays(fromDate, offset);
    const dateStr = getDateStr(date);

    if (!isPersonalStudyDay(config.studyDays, date)) {
      result.set(dateStr, { kind: 'off' });
      continue;
    }

    const existingGoal = goalsByDate.get(dateStr);
    if (existingGoal) {
      const target: PersonalGoalTarget = {
        dafNum: existingGoal.daf_num,
        amud: existingGoal.amud,
      };
      result.set(dateStr, {
        kind: 'learn',
        masechet,
        target,
        goalStatus: existingGoal.status,
      });
      if (dateStr >= todayStr) {
        const idx = unitIndex(units, target);
        if (idx >= cursor) cursor = idx + 1;
      }
      continue;
    }

    if (dateStr < todayStr) {
      result.set(dateStr, { kind: 'empty' });
      continue;
    }

    if (cursor >= units.length) {
      result.set(dateStr, { kind: 'done' });
      continue;
    }

    const target = units[cursor];
    cursor += 1;
    result.set(dateStr, {
      kind: 'learn',
      masechet,
      target,
      goalStatus: null,
    });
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
  if (entry.goalStatus === 'done') {
    return { learned: true, partial: false, partialAmud: null, dafLabel };
  }
  if (entry.goalStatus === 'partial') {
    return {
      learned: false,
      partial: true,
      partialAmud: entry.target.amud,
      dafLabel,
    };
  }

  const record = records instanceof Map
    ? records.get(`${entry.masechet}_${entry.target.dafNum}`)
    : records.find(
        (item) => item.masechet === entry.masechet && item.daf_num === entry.target.dafNum,
      );
  if (!record) {
    return { learned: false, partial: false, partialAmud: null, dafLabel };
  }
  if (record.status === 'learned') {
    return { learned: true, partial: false, partialAmud: null, dafLabel };
  }
  if (entry.target.amud) {
    if (record.status === 'partial' && record.amud === entry.target.amud) {
      return { learned: true, partial: false, partialAmud: null, dafLabel };
    }
    return { learned: false, partial: false, partialAmud: null, dafLabel };
  }
  return {
    learned: false,
    partial: record.status === 'partial',
    partialAmud: record.amud ?? null,
    dafLabel,
  };
}
