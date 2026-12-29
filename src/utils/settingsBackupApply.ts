import { getSettings } from '../db/database';
import type { SettingsFeedback } from '../hooks/useSettingsFeedback';
import type { BackupData } from '../services/backup';
import { captureException } from '../services/sentry';
import { getNotificationPermissionStatus } from './notificationPermission';
import { scheduleNotifications } from './notifications';
import { shouldScheduleRemindersAfterLaunch } from './onboarding';
import {
  reminderModeFromSettings,
  schedulesForReminderSettings,
} from './reminderSchedule';

export type BackupImportMode = 'merge' | 'replace';

export type ApplyImportedBackupResult = {
  imported: boolean;
  feedback: SettingsFeedback;
};

export const BACKUP_IMPORT_FAILURE_FEEDBACK: SettingsFeedback = {
  title: 'שגיאה בייבוא',
  message: 'לא הצלחנו לייבא את קובץ הגיבוי. הנתונים הקיימים לא שונו.',
  iconName: 'alert-circle-outline',
  compact: true,
};

export function backupImportFeedback(
  mode: BackupImportMode,
  scheduleFailed: boolean,
): SettingsFeedback {
  if (mode === 'merge') {
    if (scheduleFailed) {
      return {
        title: 'הגיבוי יובא בהצלחה',
        message:
          'הנתונים מוזגו עם ההיסטוריה הקיימת. לא הצלחנו לתזמן מחדש את התזכורות. אפשר לשמור שוב את שעת התזכורת בהגדרות.',
        iconName: 'alert-circle-outline',
        toast: true,
        autoCloseMs: 4500,
      };
    }
    return {
      title: 'הגיבוי יובא בהצלחה',
      message: 'הנתונים מוזגו עם ההיסטוריה הקיימת.',
      iconName: 'checkmark-circle',
      toast: true,
      autoCloseMs: 3000,
    };
  }
  if (scheduleFailed) {
    return {
      title: 'הגיבוי יובא בהצלחה',
      message:
        'כל הנתונים וההגדרות הוחלפו בגיבוי. לא הצלחנו לתזמן מחדש את התזכורות. אפשר לשמור שוב את שעת התזכורת בהגדרות.',
      iconName: 'alert-circle-outline',
      toast: true,
      autoCloseMs: 4500,
    };
  }
  return {
    title: 'הגיבוי יובא בהצלחה',
    message: 'כל הנתונים וההגדרות הוחלפו בגיבוי.',
    iconName: 'checkmark-circle',
    toast: true,
    autoCloseMs: 3000,
  };
}
export async function applyImportedBackup(
  backup: BackupData,
  mode: BackupImportMode,
  importBackup: (data: BackupData, importMode: BackupImportMode) => void,
): Promise<ApplyImportedBackupResult> {
  try {
    importBackup(backup, mode);
  } catch (error) {
    captureException(error);
    return { imported: false, feedback: BACKUP_IMPORT_FAILURE_FEEDBACK };
  }

  let scheduleFailed = false;
  try {
    const settings = getSettings();
    const reminderMode = reminderModeFromSettings(settings.notif_mode);
    const osPermission = await getNotificationPermissionStatus();
    const canSchedule = shouldScheduleRemindersAfterLaunch(settings.onboarding_completed);
    await scheduleNotifications(
      settings.notification_hour,
      settings.notification_minute,
      reminderMode,
      schedulesForReminderSettings(settings.day_schedules, reminderMode),
      canSchedule && settings.notifications_enabled === 1 && osPermission === 'granted',
      { sound: settings.notification_sound_enabled !== 0 },
    );
  } catch {
    scheduleFailed = true;
  }

  return {
    imported: true,
    feedback: backupImportFeedback(mode, scheduleFailed),
  };
}
