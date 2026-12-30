import { subDays } from 'date-fns';
import { getDateStr } from './dafYomi';
import { previousPersonalStudyDate } from './personalCatchUp';
import type { PersonalPaceConfig } from './personalPaceConfig';
import { atLocalNoon } from './dafDayBoundary';

export function resolveCalendarCatchUpEndDate(params: {
  selectedDate: Date;
  today: Date;
  isPersonalOnly: boolean;
  personalStudyDays?: PersonalPaceConfig['studyDays'];
}): Date {
  const selectedStr = getDateStr(params.selectedDate);
  const todayStr = getDateStr(params.today);
  if (selectedStr !== todayStr) {
    return params.selectedDate;
  }
  if (params.isPersonalOnly) {
    return previousPersonalStudyDate(params.today, params.personalStudyDays ?? 'everyDay');
  }
  return atLocalNoon(subDays(params.today, 1));
}
