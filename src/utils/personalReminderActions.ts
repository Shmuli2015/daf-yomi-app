import {
  getPersonalDailyGoals,
  getPersonalTrackRecords,
  getSettings,
  updatePersonalTrackRecord,
  upsertPersonalDailyGoal,
} from '../db/database';
import { getDafDayDate } from './dafDayBoundary';
import { getDateStr } from './dafYomi';
import { resolvePersonalAmudProgress } from './personalAmudProgress';
import { getMasechetHeByEn } from './personalLabels';
import { planPersonalDay, type PersonalDayPlan } from './personalPace';
import { parsePersonalPaceConfig } from './personalPaceConfig';
import { getPrimaryPersonalMasechet } from './personalReminders';
import { isPersonalOnlyMode } from './studyFocusMode';
import type { StudyReminderTarget } from './studyReminderTarget';

function resolveTodayPlan(): PersonalDayPlan | null {
  const settings = getSettings();
  if (!isPersonalOnlyMode(settings)) return null;

  const studyDate = getDafDayDate(new Date(), settings);
  const dateStr = getDateStr(studyDate);
  return planPersonalDay({
    dateStr,
    date: studyDate,
    config: parsePersonalPaceConfig(settings.personal_pace_config),
    masechet: getPrimaryPersonalMasechet(settings),
    records: getPersonalTrackRecords(),
    existingGoal: getPersonalDailyGoals().find((goal) => goal.date === dateStr) ?? null,
    nowIso: new Date().toISOString(),
  });
}

export function getPersonalReminderReaderTarget(): StudyReminderTarget | null {
  const plan = resolveTodayPlan();
  if (plan?.kind !== 'learn') return null;
  const { goal } = plan;
  return {
    masechetEn: goal.masechet,
    masechetHe: getMasechetHeByEn(goal.masechet),
    dafNum: goal.daf_num,
    amud: goal.amud ?? 'a',
    dateStr: goal.date,
  };
}

export function finishPersonalGoalFromReminder(): boolean {
  const plan = resolveTodayPlan();
  if (plan?.kind !== 'learn' || plan.goal.status === 'done') return false;

  const { goal } = plan;
  if (goal.amud) {
    const existing = getPersonalTrackRecords().find(
      (record) => record.masechet === goal.masechet && record.daf_num === goal.daf_num,
    );
    const resolved = resolvePersonalAmudProgress({
      masechet: goal.masechet,
      dafNum: goal.daf_num,
      existing,
      amud: goal.amud,
    });
    updatePersonalTrackRecord(goal.masechet, goal.daf_num, resolved.status, resolved.amud);
  } else {
    updatePersonalTrackRecord(goal.masechet, goal.daf_num, 'learned', null);
  }

  upsertPersonalDailyGoal({
    ...goal,
    status: 'done',
    completedAt: new Date().toISOString(),
  });
  return true;
}
