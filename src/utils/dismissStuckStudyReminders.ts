import * as Notifications from 'expo-notifications';
import { getDailyRecord, getPersonalDailyGoals, getSettings } from '../db/database';
import { getDafDayDate } from './dafDayBoundary';
import { getDateStr } from './dafYomi';
import { dismissReminderFromTray } from './dismissReminderFromTray';
import { isPersonalOnlyMode } from './studyFocusMode';

import { isSnoozeReminderId } from './snoozeConstants';
import { cancelExistingSnoozeReminders } from './scheduleSnoozeReminder';

export async function dismissStuckStudyReminders(): Promise<void> {
  try {
    const settings = getSettings();
    const todayStr = getDateStr(getDafDayDate(new Date(), settings));
    const isTodayDone = isPersonalOnlyMode(settings)
      ? getPersonalDailyGoals().some(goal => goal.date === todayStr && goal.status === 'done')
      : getDailyRecord(todayStr)?.status === 'learned';
    if (isTodayDone) {
      await Promise.all([cancelExistingSnoozeReminders(), dismissReminderFromTray()]);
      return;
    }

    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const hasSnoozePending = scheduled.some(item => isSnoozeReminderId(item.identifier));
    if (hasSnoozePending) {
      await dismissReminderFromTray();
    }
  } catch (e) {
    console.warn('Dismiss stuck reminders error:', e);
  }
}
