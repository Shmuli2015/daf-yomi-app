export type ExistingAppUseSignals = {
  seenAppVersion: string | null | undefined;
  studyFocusMode: string | null | undefined;
  personalPaceConfig: string | null | undefined;
  activePersonalMasechet: string | null | undefined;
  pinnedPersonalMasechtot: string | null | undefined;
  hasDailyRecords: boolean;
  hasPersonalTrackRecords: boolean;
  hasPersonalDailyGoals: boolean;
  hasCompletedCycles: boolean;
};

export type BackupOnboardingSignals = {
  recordsCount: number;
  personalTrackRecordsCount: number;
  personalDailyGoalsCount: number;
  completedCyclesCount: number;
  seenAppVersion: string | null | undefined;
  studyFocusMode: string | null | undefined;
  personalPaceConfig: string | null | undefined;
  activePersonalMasechet: string | null | undefined;
  pinnedPersonalMasechtot: string | null | undefined;
};

function hasText(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isOnboardingCompleted(value: number | null | undefined): boolean {
  return value === 1;
}

export function shouldShowOnboarding(value: number | null | undefined): boolean {
  return !isOnboardingCompleted(value);
}

export function hasExistingAppUse(signals: ExistingAppUseSignals): boolean {
  return (
    hasText(signals.seenAppVersion) ||
    signals.studyFocusMode === 'personalOnly' ||
    hasText(signals.personalPaceConfig) ||
    hasText(signals.activePersonalMasechet) ||
    hasText(signals.pinnedPersonalMasechtot) ||
    signals.hasDailyRecords ||
    signals.hasPersonalTrackRecords ||
    signals.hasPersonalDailyGoals ||
    signals.hasCompletedCycles
  );
}

export function backupHasExistingAppUse(signals: BackupOnboardingSignals): boolean {
  return hasExistingAppUse({
    seenAppVersion: signals.seenAppVersion,
    studyFocusMode: signals.studyFocusMode,
    personalPaceConfig: signals.personalPaceConfig,
    activePersonalMasechet: signals.activePersonalMasechet,
    pinnedPersonalMasechtot: signals.pinnedPersonalMasechtot,
    hasDailyRecords: signals.recordsCount > 0,
    hasPersonalTrackRecords: signals.personalTrackRecordsCount > 0,
    hasPersonalDailyGoals: signals.personalDailyGoalsCount > 0,
    hasCompletedCycles: signals.completedCyclesCount > 0,
  });
}

export function resolveOnboardingCompletedFromBackup(
  rawValue: unknown,
  hasExistingUse: boolean,
): number {
  if (rawValue === 1 || rawValue === 0) {
    return rawValue;
  }
  return hasExistingUse ? 1 : 0;
}

export function shouldScheduleRemindersAfterLaunch(
  onboardingCompleted: number | null | undefined,
): boolean {
  return isOnboardingCompleted(onboardingCompleted);
}
