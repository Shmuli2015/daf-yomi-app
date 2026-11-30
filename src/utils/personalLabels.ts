import { addDays } from 'date-fns';
import { SHAS_MASECHTOT, numberToGematria } from '../data/shas';
import { normalizeMasechetEn } from './dafNavigation';
import type { PersonalGoalTarget } from './personalPace';
import type { PersonalPaceConfig } from './personalPaceConfig';

const WEEKDAY_NAMES_HE = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'] as const;

export function getMasechetHeByEn(masechetEn: string): string {
  const normalized = normalizeMasechetEn(masechetEn);
  return SHAS_MASECHTOT.find((m) => m.en === masechetEn || m.en === normalized)?.he ?? masechetEn;
}

export function formatPersonalTargetLabel(target: PersonalGoalTarget): string {
  const daf = `דף ${numberToGematria(target.dafNum)}`;
  if (target.amud === 'a') return `${daf} עמוד א׳`;
  if (target.amud === 'b') return `${daf} עמוד ב׳`;
  return daf;
}

export function formatNextStudyDayLabel(date: Date, daysUntilNextStudyDay: number): string {
  if (daysUntilNextStudyDay <= 1) return 'מחר';
  const weekday = addDays(date, daysUntilNextStudyDay).getDay();
  return `ביום ${WEEKDAY_NAMES_HE[weekday]}`;
}

export const PERSONAL_PACE_UNIT_LABELS_HE = { daf: 'דף ליום', amud: 'עמוד ליום' } as const;
export const PERSONAL_STUDY_DAYS_LABELS_HE = {
  everyDay: 'כל יום',
  sunToThu: 'ראשון עד חמישי',
} as const;

export function formatPersonalPaceLabel(config: PersonalPaceConfig): string {
  return `${PERSONAL_PACE_UNIT_LABELS_HE[config.unit]}, ${PERSONAL_STUDY_DAYS_LABELS_HE[config.studyDays]}`;
}

export function formatRemainingStudyDaysLabel(remainingUnits: number): string {
  if (remainingUnits <= 0) return 'המסכת הסתיימה';
  if (remainingUnits === 1) return 'עוד יום אחד לסיום';
  if (remainingUnits === 2) return 'עוד יומיים לסיום';
  return `עוד ${remainingUnits} ימים לסיום`;
}

