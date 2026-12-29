import {
  buildOnboardingSummary,
  getOnboardingSkipAction,
  getPreviousOnboardingStep,
  ONBOARDING_STEPS,
} from '../onboardingFlow';

const baseSummary = {
  personalSummary: null,
  reminderEnabled: true,
  reminderIssue: null,
  timeLabel: '07:30',
};

describe('onboardingFlow', () => {
  it('has three steps and goes back one step at a time', () => {
    expect(ONBOARDING_STEPS).toEqual(['studyMode', 'reminder', 'summary']);
    expect(getPreviousOnboardingStep('studyMode')).toBeNull();
    expect(getPreviousOnboardingStep('reminder')).toBe('studyMode');
    expect(getPreviousOnboardingStep('summary')).toBe('reminder');
  });

  it('never skips straight into the permission prompt', () => {
    expect(getOnboardingSkipAction('studyMode')).toBe('useDefaults');
    expect(getOnboardingSkipAction('reminder')).toBe('declineReminder');
    expect(getOnboardingSkipAction('summary')).toBeNull();
  });

  it('summarizes daf yomi with the chosen reminder time', () => {
    expect(buildOnboardingSummary(baseSummary)).toEqual({
      study: 'דף יומי',
      reminder: 'בשעה 07:30',
      reminderNote: null,
    });
  });

  it('summarizes a personal plan and explains a denied permission', () => {
    expect(
      buildOnboardingSummary({
        ...baseSummary,
        personalSummary: 'ברכות · דף ליום · כל יום',
        reminderEnabled: false,
        reminderIssue: 'permissionDenied',
      }),
    ).toEqual({
      study: 'ברכות · דף ליום · כל יום',
      reminder: 'כבויה',
      reminderNote: 'לא אושרה הרשאה. אפשר להפעיל בהגדרות.',
    });
  });

  it('shows no note when the user turned the reminder off', () => {
    expect(
      buildOnboardingSummary({ ...baseSummary, reminderEnabled: false }).reminderNote,
    ).toBeNull();
  });
});
