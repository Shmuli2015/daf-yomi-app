import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getAllRecords, getPersonalDailyGoals, getPersonalTrackRecords } from '../db/database';
import { getDafDayDate } from './dafDayBoundary';
import { getDateStr } from './dafYomi';
import { getStudyReminderCopy } from './notificationCopy';
import {
  buildPersonalReminderContent,
  getPrimaryPersonalMasechet,
  isReminderDayAllowed,
  type ReminderSettings,
} from './personalReminders';
import { parsePersonalPaceConfig } from './personalPaceConfig';
import { projectPersonalSchedule, type PersonalScheduleEntry } from './personalSchedule';
import {
  REMINDER_WINDOW_DAYS,
  getCompletedDafYomiDates,
  getCompletedPersonalGoalDates,
  isReminderDateCompleted,
  type ReminderCompletionContext,
} from './reminderCompletion';
import { isPersonalOnlyMode } from './studyFocusMode';
import { buildStudyReminderTarget } from './studyReminderTarget';
import {
  DEFAULT_SCHEDULES,
  parseDaySchedulesJson,
  reminderModeFromSettings,
  resolveSchedulesForReminderMode,
  schedulesForReminderSettings,
  type DaySchedule,
} from './reminderScheduleParse';

export function buildReminderContent(
  settings: ReminderSettings,
  dafDate: Date,
  precomputedSchedule?: Map<string, PersonalScheduleEntry>,
) {
  if (isPersonalOnlyMode(settings)) {
    return buildPersonalReminderContent(
      settings,
      dafDate,
      precomputedSchedule ? [] : getPersonalTrackRecords(),
      precomputedSchedule ? [] : getPersonalDailyGoals(),
      new Date(),
      precomputedSchedule,
    );
  }
  const copy = getStudyReminderCopy(dafDate);
  return { title: copy.title, body: copy.body, data: buildStudyReminderTarget(dafDate) };
}

export { REMINDER_WINDOW_DAYS };

export {
  DEFAULT_SCHEDULES,
  parseDaySchedulesJson,
  reminderModeFromSettings,
  resolveSchedulesForReminderMode,
  schedulesForReminderSettings,
  type DaySchedule,
};

export type ReminderConfig = {
  mode: 'daily' | 'custom';
  hour: number;
  minute: number;
  schedules: DaySchedule[];
};

export function resolveReminderTime(day: Date, config: ReminderConfig): Date | null {
  const target = new Date(day);
  if (config.mode === 'daily') {
    target.setHours(config.hour, config.minute, 0, 0);
    return target;
  }
  const dayOfWeek = day.getDay();
  const schedule = config.schedules[dayOfWeek];
  if (!schedule || !schedule.enabled) return null;
  target.setHours(schedule.hour, schedule.minute, 0, 0);
  return target;
}

export function getScheduledForFromContentData(data: unknown): number | null {
  if (!data || typeof data !== 'object') return null;
  const value = (data as { scheduledFor?: unknown }).scheduledFor;
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function preparePersonalScheduleForWindow(
  dafDaySettings: ReminderSettings,
  now: Date,
  windowDays: number = REMINDER_WINDOW_DAYS,
): Map<string, PersonalScheduleEntry> | undefined {
  if (!isPersonalOnlyMode(dafDaySettings)) return undefined;
  const masechetEn = getPrimaryPersonalMasechet(dafDaySettings);
  if (!masechetEn) return undefined;

  const records = getPersonalTrackRecords();
  const goals = getPersonalDailyGoals();
  const config = parsePersonalPaceConfig(dafDaySettings.personal_pace_config);
  const today = getDafDayDate(now, dafDaySettings);
  const todayStr = getDateStr(today);

  return projectPersonalSchedule({
    masechet: masechetEn,
    config,
    records,
    goals,
    fromDate: today,
    dayCount: windowDays,
    todayStr,
  });
}

export function createReminderCompletionContext(
  dafDaySettings: ReminderSettings,
  precomputedSchedule?: Map<string, PersonalScheduleEntry>,
): ReminderCompletionContext {
  if (isPersonalOnlyMode(dafDaySettings)) {
    return {
      kind: 'personal',
      completedGoalDates: getCompletedPersonalGoalDates(getPersonalDailyGoals()),
      precomputedSchedule,
    };
  }
  return {
    kind: 'dafYomi',
    completedDates: getCompletedDafYomiDates(getAllRecords()),
  };
}

export async function scheduleReminderWindow(
  now: Date,
  config: ReminderConfig,
  dafDaySettings: ReminderSettings,
  sound: boolean,
): Promise<number> {
  const notificationPromises: Promise<string>[] = [];
  const precomputedSchedule = preparePersonalScheduleForWindow(
    dafDaySettings,
    now,
    REMINDER_WINDOW_DAYS + 2,
  );
  const completionContext = createReminderCompletionContext(dafDaySettings, precomputedSchedule);

  for (let dayOffset = 0; dayOffset < REMINDER_WINDOW_DAYS; dayOffset++) {
    const day = new Date(now);
    day.setDate(now.getDate() + dayOffset);
    const reminderTime = resolveReminderTime(day, config);
    if (!reminderTime || reminderTime.getTime() <= now.getTime()) {
      continue;
    }
    const dafDate = getDafDayDate(reminderTime, dafDaySettings);
    if (!isReminderDayAllowed(dafDaySettings, dafDate)) {
      continue;
    }
    if (isReminderDateCompleted(getDateStr(dafDate), completionContext)) {
      continue;
    }
    notificationPromises.push(
      scheduleStudyReminderAt(reminderTime, dafDaySettings, sound, precomputedSchedule),
    );
  }

  const scheduledIds = await Promise.all(notificationPromises);
  return scheduledIds.length;
}

export async function scheduleStudyReminderAt(
  reminderTime: Date,
  dafDaySettings: ReminderSettings,
  sound: boolean,
  precomputedSchedule?: Map<string, PersonalScheduleEntry>,
): Promise<string> {
  const dafDate = getDafDayDate(reminderTime, dafDaySettings);
  const { title, body, data } = buildReminderContent(dafDaySettings, dafDate, precomputedSchedule);
  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound,
      priority: Notifications.AndroidNotificationPriority.MAX,
      categoryIdentifier: 'study-reminder',
      data: {
        ...data,
        scheduledFor: reminderTime.getTime(),
      },
    },
    trigger:
      Platform.OS === 'android'
        ? {
            channelId: 'default',
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: reminderTime,
          }
        : {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: reminderTime,
          },
  });
}
