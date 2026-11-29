import type { PersonalStudyDays } from './personalPaceConfig';

const SUNDAY_THROUGH_THURSDAY_LAST_INDEX = 4;
const DAYS_IN_WEEK = 7;

export function isPersonalStudyDay(studyDays: PersonalStudyDays, date: Date): boolean {
  if (studyDays === 'everyDay') return true;
  return date.getDay() <= SUNDAY_THROUGH_THURSDAY_LAST_INDEX;
}

export function daysUntilNextStudyDay(studyDays: PersonalStudyDays, date: Date): number {
  for (let offset = 1; offset <= DAYS_IN_WEEK; offset += 1) {
    const candidate = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12);
    if (isPersonalStudyDay(studyDays, candidate)) return offset;
  }
  return 1;
}
