import type {
  PersonalDailyGoalRecord,
  PersonalDailyGoalStatus,
  PersonalTrackRecord,
} from '../db/types';
import type { PersonalPaceConfig, PersonalPaceUnit } from './personalPaceConfig';
import { daysUntilNextStudyDay, isPersonalStudyDay } from './personalStudyDays';
import { getDateStr } from './dafYomi';
import { getMasechetDafim, isAmudAvailable } from './shas';

export type PersonalGoalTarget = {
  dafNum: number;
  amud: 'a' | 'b' | null;
};

export type PersonalDayPlan =
  | { kind: 'noMasechet' }
  | { kind: 'siyum'; masechet: string }
  | {
      kind: 'offDay';
      masechet: string;
      nextTarget: PersonalGoalTarget | null;
      daysUntilNextStudyDay: number;
    }
  | { kind: 'learn'; goal: PersonalDailyGoalRecord; shouldPersist: boolean };

export function listPersonalUnits(masechet: string, unit: PersonalPaceUnit): PersonalGoalTarget[] {
  const dafim = getMasechetDafim(masechet);
  if (unit === 'daf') {
    return dafim.map((dafNum) => ({ dafNum, amud: null }));
  }
  const units: PersonalGoalTarget[] = [];
  for (const dafNum of dafim) {
    for (const amud of ['a', 'b'] as const) {
      if (isAmudAvailable(masechet, dafNum, amud)) {
        units.push({ dafNum, amud });
      }
    }
  }
  return units;
}

function isTargetLearned(
  target: PersonalGoalTarget,
  record: PersonalTrackRecord | undefined,
): boolean {
  if (!record) return false;
  if (record.status === 'learned') return true;
  return target.amud !== null && record.status === 'partial' && record.amud === target.amud;
}

function recordDateStr(learnedAt: string | undefined): string | null {
  if (!learnedAt) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(learnedAt)) return learnedAt.slice(0, 10);
  const parsed = new Date(learnedAt);
  if (Number.isNaN(parsed.getTime())) return null;
  return getDateStr(parsed);
}

function isTargetLearnedAsOf(
  target: PersonalGoalTarget,
  record: PersonalTrackRecord | undefined,
  dateStr: string,
): boolean {
  if (!isTargetLearned(target, record) || !record) return false;
  const learnedDateStr = recordDateStr(record.learnedAt);
  return learnedDateStr == null || learnedDateStr <= dateStr;
}

function hasStopPoint(record: PersonalTrackRecord | undefined): boolean {
  return Boolean(record?.stop_point?.trim());
}

function indexRecordsByDaf(
  masechet: string,
  records: PersonalTrackRecord[],
): Map<number, PersonalTrackRecord> {
  const byDaf = new Map<number, PersonalTrackRecord>();
  for (const record of records) {
    if (record.masechet === masechet) {
      byDaf.set(record.daf_num, record);
    }
  }
  return byDaf;
}

export function findNextPersonalTarget(
  masechet: string,
  unit: PersonalPaceUnit,
  records: PersonalTrackRecord[],
): PersonalGoalTarget | null {
  const byDaf = indexRecordsByDaf(masechet, records);
  for (const target of listPersonalUnits(masechet, unit)) {
    if (!isTargetLearned(target, byDaf.get(target.dafNum))) {
      return target;
    }
  }
  return null;
}

export function findNextPersonalTargetAsOf(
  masechet: string,
  unit: PersonalPaceUnit,
  records: PersonalTrackRecord[],
  dateStr: string,
): PersonalGoalTarget | null {
  const byDaf = indexRecordsByDaf(masechet, records);
  for (const target of listPersonalUnits(masechet, unit)) {
    if (!isTargetLearnedAsOf(target, byDaf.get(target.dafNum), dateStr)) {
      return target;
    }
  }
  return null;
}

export function countRemainingPersonalUnits(
  masechet: string,
  unit: PersonalPaceUnit,
  records: PersonalTrackRecord[],
): number {
  const byDaf = indexRecordsByDaf(masechet, records);
  return listPersonalUnits(masechet, unit).filter(
    (target) => !isTargetLearned(target, byDaf.get(target.dafNum)),
  ).length;
}

export function deriveGoalStatus(
  goal: Pick<PersonalDailyGoalRecord, 'masechet' | 'unit' | 'daf_num' | 'amud'>,
  records: PersonalTrackRecord[],
): PersonalDailyGoalStatus {
  const record = indexRecordsByDaf(goal.masechet, records).get(goal.daf_num);
  if (isTargetLearned({ dafNum: goal.daf_num, amud: goal.amud }, record)) return 'done';
  if (goal.unit === 'daf' && record?.status === 'partial') return 'partial';
  if (goal.unit === 'amud' && record?.status === 'partial' && hasStopPoint(record)) return 'partial';
  return 'pending';
}

function withDerivedStatus(
  goal: PersonalDailyGoalRecord,
  records: PersonalTrackRecord[],
  nowIso: string,
): PersonalDailyGoalRecord {
  const status = deriveGoalStatus(goal, records);
  return {
    ...goal,
    status,
    completedAt: status === 'done' ? goal.completedAt ?? nowIso : null,
  };
}

function isSameGoal(a: PersonalDailyGoalRecord, b: PersonalDailyGoalRecord): boolean {
  return a.status === b.status && a.completedAt === b.completedAt;
}

export function planPersonalDay(params: {
  dateStr: string;
  date: Date;
  config: PersonalPaceConfig;
  masechet: string | null;
  records: PersonalTrackRecord[];
  existingGoal: PersonalDailyGoalRecord | null;
  nowIso: string;
}): PersonalDayPlan {
  const { dateStr, date, config, masechet, records, existingGoal, nowIso } = params;

  if (!masechet) return { kind: 'noMasechet' };

  if (!isPersonalStudyDay(config.studyDays, date)) {
    return {
      kind: 'offDay',
      masechet,
      nextTarget: findNextPersonalTarget(masechet, config.unit, records),
      daysUntilNextStudyDay: daysUntilNextStudyDay(config.studyDays, date),
    };
  }

  if (existingGoal && existingGoal.date === dateStr) {
    const refreshed = withDerivedStatus(existingGoal, records, nowIso);
    const hasProgress = refreshed.status !== 'pending';
    const matchesSettings =
      existingGoal.masechet === masechet && existingGoal.unit === config.unit;
    const existingMasechetFinished =
      findNextPersonalTarget(existingGoal.masechet, existingGoal.unit, records) == null;
    if (existingMasechetFinished && refreshed.status === 'done' && existingGoal.masechet === masechet) {
      return { kind: 'siyum', masechet };
    }
    const keepExistingGoal =
      !existingMasechetFinished && (matchesSettings || hasProgress);
    if (keepExistingGoal) {
      return {
        kind: 'learn',
        goal: refreshed,
        shouldPersist: !isSameGoal(refreshed, existingGoal),
      };
    }
  }

  const target = findNextPersonalTarget(masechet, config.unit, records);
  if (!target) return { kind: 'siyum', masechet };

  const created = withDerivedStatus(
    {
      date: dateStr,
      masechet,
      unit: config.unit,
      daf_num: target.dafNum,
      amud: target.amud,
      status: 'pending',
      completedAt: null,
    },
    records,
    nowIso,
  );
  return { kind: 'learn', goal: created, shouldPersist: true };
}
