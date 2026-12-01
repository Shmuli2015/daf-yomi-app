import { differenceInCalendarDays } from 'date-fns';
import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../db/types';
import { getDafDayDate, type DafDayBoundarySettings } from './dafDayBoundary';
import { getDateStr } from './dafYomi';
import { getPersonalReminderCopy } from './notificationCopy';
import { getMasechetHeByEn } from './personalLabels';
import { parsePersonalPaceConfig } from './personalPaceConfig';
import {
  formatPersonalStudyDayLabel,
  projectPersonalSchedule,
  type PersonalScheduleEntry,
} from './personalSchedule';
import { isPersonalStudyDay } from './personalStudyDays';
import { parsePinnedPersonalMasechtot } from './pinnedPersonalMasechtot';
import { isPersonalOnlyMode } from './studyFocusMode';
import type { Amud } from './dafNavigation';

export type ReminderTrack = 'dafYomi' | 'personal';

export type ReminderSettings = DafDayBoundarySettings & {
  study_focus_mode?: string | null;
  personal_pace_config?: string | null;
  pinned_personal_masechtot?: string | null;
  active_personal_masechet?: string | null;
};

export type PersonalReminderData = {
  track: 'personal';
  dateStr: string;
  masechetEn: string;
  masechetHe: string;
  dafNum: number;
  amud: Amud;
};

export function getPrimaryPersonalMasechet(settings: ReminderSettings): string | null {
  return (
    parsePinnedPersonalMasechtot(
      settings.pinned_personal_masechtot,
      settings.active_personal_masechet,
    )[0] ?? null
  );
}

export function isReminderDayAllowed(settings: ReminderSettings, studyDate: Date): boolean {
  if (!isPersonalOnlyMode(settings)) return true;
  if (!getPrimaryPersonalMasechet(settings)) return false;
  const config = parsePersonalPaceConfig(settings.personal_pace_config);
  return isPersonalStudyDay(config.studyDays, studyDate);
}

export function buildPersonalReminderContent(
  settings: ReminderSettings,
  studyDate: Date,
  records: PersonalTrackRecord[] = [],
  goals: PersonalDailyGoalRecord[] = [],
  now: Date = new Date(),
  precomputedSchedule?: Map<string, PersonalScheduleEntry>,
) {
  const masechetEn = getPrimaryPersonalMasechet(settings);
  const masechetHe = masechetEn ? getMasechetHeByEn(masechetEn) : null;
  const config = parsePersonalPaceConfig(settings.personal_pace_config);
  const dateStr = getDateStr(studyDate);
  const today = getDafDayDate(now, settings);
  const todayStr = getDateStr(today);

  let dayLabel: string | null = masechetHe ? `מסכת ${masechetHe}` : null;
  let dafNum = 2;
  let amud: Amud = 'a';

  if (masechetEn) {
    let entry = precomputedSchedule ? precomputedSchedule.get(dateStr) : undefined;
    if (!entry && !precomputedSchedule) {
      const fromDate = dateStr < todayStr ? studyDate : today;
      const dayCount = Math.max(1, differenceInCalendarDays(studyDate, fromDate) + 1);
      const schedule = projectPersonalSchedule({
        masechet: masechetEn,
        config,
        records,
        goals,
        fromDate,
        dayCount,
        todayStr,
      });
      entry = schedule.get(dateStr);
    }
    if (entry?.kind === 'learn') {
      dayLabel = formatPersonalStudyDayLabel(masechetHe ?? masechetEn, entry.target);
      dafNum = entry.target.dafNum;
      amud = entry.target.amud ?? 'a';
    }
  }

  const copy = getPersonalReminderCopy(dayLabel);
  const data: PersonalReminderData = {
    track: 'personal',
    dateStr,
    masechetEn: masechetEn ?? '',
    masechetHe: masechetHe ?? '',
    dafNum,
    amud,
  };
  return { title: copy.title, body: copy.body, data };
}

export function getReminderTrackFromData(raw: unknown): ReminderTrack {
  let data: unknown = raw;
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch {
      return 'dafYomi';
    }
  }
  if (data && typeof data === 'object' && (data as { track?: unknown }).track === 'personal') {
    return 'personal';
  }
  return 'dafYomi';
}
