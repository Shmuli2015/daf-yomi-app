export const ONBOARDING_STEPS = ['studyMode', 'reminder', 'summary'] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const ONBOARDING_DEFAULT_REMINDER = { hour: 7, minute: 30 };

export type OnboardingSkipAction = 'useDefaults' | 'declineReminder';

export type OnboardingReminderIssue = 'permissionDenied' | 'failed' | null;

export type OnboardingSummaryInput = {
  personalSummary: string | null;
  reminderEnabled: boolean;
  reminderIssue: OnboardingReminderIssue;
  timeLabel: string;
};

export type OnboardingSummary = {
  study: string;
  reminder: string;
  reminderNote: string | null;
};

const REMINDER_ISSUE_NOTES = {
  permissionDenied: 'לא אושרה הרשאה. אפשר להפעיל בהגדרות.',
  failed: 'לא הצלחנו להפעיל את התזכורת. אפשר לנסות שוב בהגדרות.',
};

export function getPreviousOnboardingStep(step: OnboardingStep): OnboardingStep | null {
  return ONBOARDING_STEPS[ONBOARDING_STEPS.indexOf(step) - 1] ?? null;
}

export function getOnboardingSkipAction(step: OnboardingStep): OnboardingSkipAction | null {
  if (step === 'studyMode') return 'useDefaults';
  if (step === 'reminder') return 'declineReminder';
  return null;
}

export function buildOnboardingSummary({
  personalSummary,
  reminderEnabled,
  reminderIssue,
  timeLabel,
}: OnboardingSummaryInput): OnboardingSummary {
  return {
    study: personalSummary ?? 'דף יומי',
    reminder: reminderEnabled ? `בשעה ${timeLabel}` : 'כבויה',
    reminderNote: !reminderEnabled && reminderIssue ? REMINDER_ISSUE_NOTES[reminderIssue] : null,
  };
}
