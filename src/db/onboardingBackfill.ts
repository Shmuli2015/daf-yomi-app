import { hasExistingAppUse } from '../utils/onboarding';
import { db } from './connection';

function tableHasRows(tableName: string): boolean {
  const row = db.getFirstSync(`SELECT 1 AS present FROM ${tableName} LIMIT 1`) as
    | { present?: number }
    | null;
  return row != null;
}

export function backfillOnboardingCompletedForExistingUsers() {
  const settings = db.getFirstSync(
    `SELECT seen_app_version, study_focus_mode, personal_pace_config,
            active_personal_masechet, pinned_personal_masechtot
     FROM settings WHERE id = 1`,
  ) as
    | {
        seen_app_version?: string | null;
        study_focus_mode?: string | null;
        personal_pace_config?: string | null;
        active_personal_masechet?: string | null;
        pinned_personal_masechtot?: string | null;
      }
    | null;

  if (!settings) {
    return;
  }

  const existingUse = hasExistingAppUse({
    seenAppVersion: settings.seen_app_version,
    studyFocusMode: settings.study_focus_mode,
    personalPaceConfig: settings.personal_pace_config,
    activePersonalMasechet: settings.active_personal_masechet,
    pinnedPersonalMasechtot: settings.pinned_personal_masechtot,
    hasDailyRecords: tableHasRows('daily_daf'),
    hasPersonalTrackRecords: tableHasRows('personal_track_daf'),
    hasPersonalDailyGoals: tableHasRows('personal_daily_goal'),
    hasCompletedCycles: tableHasRows('completed_cycles'),
  });

  if (existingUse) {
    db.runSync('UPDATE settings SET onboarding_completed = 1 WHERE id = 1');
  }
}

export function markOnboardingCompletedIfStudyHistoryExists() {
  const settings = db.getFirstSync(
    'SELECT onboarding_completed FROM settings WHERE id = 1',
  ) as { onboarding_completed?: number } | null;
  if (settings?.onboarding_completed === 1) {
    return;
  }
  backfillOnboardingCompletedForExistingUsers();
}
