import type { PersonalDailyGoalRecord, PersonalDailyGoalStatus, PersonalTrackRecord } from '../db/types';
import {
  deriveGoalStatus,
  findNextPersonalTargetAsOf,
  type PersonalGoalTarget,
} from './personalPace';
import type { PersonalPaceConfig } from './personalPaceConfig';
import { isPersonalStudyDay } from './personalStudyDays';

export type ResolvedPersonalDayGoal = {
  masechet: string;
  unit: PersonalPaceConfig['unit'];
  target: PersonalGoalTarget;
  status: PersonalDailyGoalStatus;
};

function parseLocalDateStr(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function findEarliestPersonalGoalDateStr(
  goals: PersonalDailyGoalRecord[],
  masechet?: string | null,
): string | null {
  const relevant = masechet ? goals.filter((goal) => goal.masechet === masechet) : goals;
  if (relevant.length === 0) return null;
  return relevant.reduce(
    (earliest, goal) => (goal.date < earliest ? goal.date : earliest),
    relevant[0].date,
  );
}

export function resolvePersonalDayGoal(params: {
  dateStr: string;
  masechet: string;
  config: PersonalPaceConfig;
  records: PersonalTrackRecord[];
  goals: PersonalDailyGoalRecord[];
  todayStr: string;
}): ResolvedPersonalDayGoal | null {
  const { dateStr, masechet, config, records, goals, todayStr } = params;
  const date = parseLocalDateStr(dateStr);
  if (!isPersonalStudyDay(config.studyDays, date)) return null;

  const frozen = goals.find((goal) => goal.date === dateStr && goal.masechet === masechet);
  if (frozen) {
    const target = { dafNum: frozen.daf_num, amud: frozen.amud };
    return {
      masechet,
      unit: frozen.unit,
      target,
      status: deriveGoalStatus(frozen, records),
    };
  }

  if (dateStr > todayStr) return null;
  const earliest = findEarliestPersonalGoalDateStr(goals, masechet);
  if (!earliest || dateStr < earliest) return null;

  const target = findNextPersonalTargetAsOf(masechet, config.unit, records, dateStr);
  if (!target) return null;
  return {
    masechet,
    unit: config.unit,
    target,
    status: deriveGoalStatus(
      {
        masechet,
        unit: config.unit,
        daf_num: target.dafNum,
        amud: target.amud,
      },
      records,
    ),
  };
}
