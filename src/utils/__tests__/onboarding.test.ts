import {
  backupHasExistingAppUse,
  hasExistingAppUse,
  isOnboardingCompleted,
  resolveOnboardingCompletedFromBackup,
  shouldScheduleRemindersAfterLaunch,
  shouldShowOnboarding,
} from '../onboarding';

const emptyUse = {
  seenAppVersion: null,
  studyFocusMode: 'dafYomi',
  personalPaceConfig: null,
  activePersonalMasechet: null,
  pinnedPersonalMasechtot: null,
  hasDailyRecords: false,
  hasPersonalTrackRecords: false,
  hasPersonalDailyGoals: false,
  hasCompletedCycles: false,
};

describe('onboarding', () => {
  it('shows onboarding only when the flag is not completed', () => {
    expect(shouldShowOnboarding(0)).toBe(true);
    expect(shouldShowOnboarding(undefined)).toBe(true);
    expect(shouldShowOnboarding(1)).toBe(false);
    expect(isOnboardingCompleted(1)).toBe(true);
  });

  it('treats seen version, study history, or a personal plan as existing use', () => {
    expect(hasExistingAppUse(emptyUse)).toBe(false);
    expect(hasExistingAppUse({ ...emptyUse, seenAppVersion: '1.6.1' })).toBe(true);
    expect(hasExistingAppUse({ ...emptyUse, hasDailyRecords: true })).toBe(true);
    expect(hasExistingAppUse({ ...emptyUse, studyFocusMode: 'personalOnly' })).toBe(true);
    expect(hasExistingAppUse({ ...emptyUse, pinnedPersonalMasechtot: '["Berachot"]' })).toBe(true);
  });

  it('marks a missing backup flag complete when the backup already has history', () => {
    expect(
      resolveOnboardingCompletedFromBackup(
        undefined,
        backupHasExistingAppUse({
          recordsCount: 2,
          personalTrackRecordsCount: 0,
          personalDailyGoalsCount: 0,
          completedCyclesCount: 0,
          seenAppVersion: null,
          studyFocusMode: 'dafYomi',
          personalPaceConfig: null,
          activePersonalMasechet: null,
          pinnedPersonalMasechtot: null,
        }),
      ),
    ).toBe(1);
    expect(resolveOnboardingCompletedFromBackup(undefined, false)).toBe(0);
    expect(resolveOnboardingCompletedFromBackup(0, true)).toBe(0);
    expect(resolveOnboardingCompletedFromBackup(1, false)).toBe(1);
  });

  it('does not schedule reminders before onboarding is complete', () => {
    expect(shouldScheduleRemindersAfterLaunch(0)).toBe(false);
    expect(shouldScheduleRemindersAfterLaunch(1)).toBe(true);
  });
});
