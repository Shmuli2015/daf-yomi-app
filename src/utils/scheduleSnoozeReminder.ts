import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { getPersonalDailyGoals, getPersonalTrackRecords, getSettings } from '../db/database';
import { getDafDayDate } from './dafDayBoundary';
import { getSnoozeReminderCopy } from './notificationCopy';
import { buildPersonalReminderContent, type ReminderTrack } from './personalReminders';
import { buildStudyReminderTarget } from './studyReminderTarget';
import { withReminderScheduleLock } from './reminderScheduleLock';

import { SNOOZE_REMINDER_PREFIX, isSnoozeReminderId } from './snoozeConstants';

const SNOOZE_SECONDS = 3600;
export { SNOOZE_REMINDER_PREFIX, isSnoozeReminderId };

async function cancelExistingSnoozeRemindersUnlocked(): Promise<void> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const snoozeItems = scheduled.filter(item => isSnoozeReminderId(item.identifier));
    await Promise.all(
      snoozeItems.map(item =>
        Notifications.cancelScheduledNotificationAsync(item.identifier).catch(() => {}),
      ),
    );
  } catch {}
}

export async function cancelExistingSnoozeReminders(): Promise<void> {
  return withReminderScheduleLock(() => cancelExistingSnoozeRemindersUnlocked());
}

export async function scheduleSnoozeReminder(
  soundEnabled: boolean,
  track: ReminderTrack = 'dafYomi',
): Promise<void> {
  return withReminderScheduleLock(async () => {
    await cancelExistingSnoozeRemindersUnlocked();

    const settings = getSettings();
    const dafDate = getDafDayDate(new Date(), settings);
    const personal =
      track === 'personal'
        ? buildPersonalReminderContent(
            settings,
            dafDate,
            getPersonalTrackRecords(),
            getPersonalDailyGoals(),
          )
        : null;
    const snoozeCopy = personal
      ? { title: 'תזכורת נוספת ללימוד', body: personal.body }
      : getSnoozeReminderCopy(dafDate);
    const data = personal ? personal.data : buildStudyReminderTarget(dafDate);
    const isAndroid = Platform.OS === 'android';

    const trigger: Notifications.NotificationTriggerInput = isAndroid
      ? {
          channelId: 'default',
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: SNOOZE_SECONDS,
          repeats: false,
        }
      : {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: SNOOZE_SECONDS,
          repeats: false,
        };

    await Notifications.scheduleNotificationAsync({
      identifier: `${SNOOZE_REMINDER_PREFIX}-${Date.now()}`,
      content: {
        title: snoozeCopy.title,
        body: snoozeCopy.body,
        sound: soundEnabled,
        priority: Notifications.AndroidNotificationPriority.MAX,
        categoryIdentifier: 'study-reminder',
        data,
      },
      trigger,
    });
  });
}
