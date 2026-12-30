import type { OnboardingStep } from '../../utils/onboardingFlow';

export const ONBOARDING_STEP_TITLES: Record<OnboardingStep, string> = {
  studyMode: 'מה לומדים?',
  reminder: 'מתי להזכיר לך?',
  summary: 'הכל מוכן',
};

export const ONBOARDING_STEP_SUBTITLES: Record<OnboardingStep, string> = {
  studyMode: 'בוחרים מסלול, ואפשר לשנות בכל עת.',
  reminder: 'תזכורת יומית עם הדף או היעד של היום.',
  summary: 'אפשר לשנות הכל בהגדרות.',
};

export const ONBOARDING_BRAND_COPY = {
  name: 'מסע דף',
  tagline: 'לימוד דף יומי בקלות',
};

export const ONBOARDING_STUDY_MODE_COPY = {
  dafYomiTitle: 'דף יומי',
  dafYomiBody: 'לומדים כל יום את הדף של המחזור.',
  personalTitle: 'לימוד אישי בלבד',
  personalBody: 'בוחרים מסכת, דף התחלה, קצב וימי לימוד.',
};

export const ONBOARDING_REMINDER_COPY = {
  toggleTitle: 'תזכורת יומית',
  timeLabel: 'שעת התזכורת',
  permissionNote: 'כדי להזכיר, האפליקציה צריכה הרשאת התראות.',
  opensDafNote: 'לחיצה על ההתראה תפתח את הדף.',
  disabledNote: 'אפשר להפעיל תזכורת גם אחר כך בהגדרות.',
};

export const ONBOARDING_PREVIEW_COPY = {
  actions: ['סיימתי את הדף!', 'הזכר לי עוד שעה'],
  disabledCaption: 'התזכורת כבויה',
};

export const ONBOARDING_SUMMARY_COPY = {
  studyLabel: 'מה לומדים',
  reminderLabel: 'תזכורת',
};

export const ONBOARDING_START_LABEL = 'אפשר להתחיל';
export const ONBOARDING_SKIP_LABEL = 'דלג';
export const ONBOARDING_NEXT_LABEL = 'המשך';
export const ONBOARDING_BACK_LABEL = 'חזרה';
