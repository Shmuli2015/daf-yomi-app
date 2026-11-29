import { getSettings } from '../db/database';
import { captureException } from '../services/sentry';
import { scheduleNotifications } from './notifications';
import { getNotificationPermissionStatus } from './notificationPermission';
import { reminderModeFromSettings, schedulesForReminderSettings } from './reminderSchedule';

export async function rescheduleStudyReminders(): Promise<void> {
  try {
    const settings = getSettings();
    if ((await getNotificationPermissionStatus()) !== 'granted') return;
    const reminderMode = reminderModeFromSettings(settings.notif_mode);
    await scheduleNotifications(
      settings.notification_hour,
      settings.notification_minute,
      reminderMode,
      schedulesForReminderSettings(settings.day_schedules, reminderMode),
      settings.notifications_enabled === 1,
      { sound: settings.notification_sound_enabled !== 0 },
    );
  } catch (error) {
    captureException(error);
  }
}
