import { useCallback, useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getSettings } from '../db/database';
import { captureException } from '../services/sentry';
import { getDafDayDate } from '../utils/dafDayBoundary';
import { scheduleNotifications } from '../utils/notifications';
import { ONBOARDING_DEFAULT_REMINDER, type OnboardingReminderIssue } from '../utils/onboardingFlow';
import { resolveOnboardingPermission } from '../utils/onboardingPermission';
import {
  buildReminderContent,
  reminderModeFromSettings,
  schedulesForReminderSettings,
} from '../utils/reminderSchedule';

async function scheduleCurrentReminders(enabled: boolean) {
  const settings = getSettings();
  const reminderMode = reminderModeFromSettings(settings.notif_mode);
  await scheduleNotifications(
    settings.notification_hour,
    settings.notification_minute,
    reminderMode,
    schedulesForReminderSettings(settings.day_schedules, reminderMode),
    enabled,
    { sound: settings.notification_sound_enabled !== 0 },
  );
}

export function useOnboardingReminder() {
  const settings = useAppStore(state => state.settings);
  const updateNotificationSettings = useAppStore(state => state.updateNotificationSettings);

  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [issue, setIssue] = useState<OnboardingReminderIssue>(null);

  const enabled = (settings?.notifications_enabled ?? 1) === 1;
  const hour = settings?.notification_hour ?? ONBOARDING_DEFAULT_REMINDER.hour;
  const minute = settings?.notification_minute ?? ONBOARDING_DEFAULT_REMINDER.minute;

  const persist = useCallback(
    (nextEnabled: boolean, nextHour: number, nextMinute: number) => {
      updateNotificationSettings(
        nextHour,
        nextMinute,
        (settings?.show_secular_date ?? 1) === 1,
        (settings?.show_confetti ?? 1) === 1,
        nextEnabled,
        settings?.notif_mode ?? 'daily',
        settings?.day_schedules ?? null,
      );
    },
    [
      settings?.day_schedules,
      settings?.notif_mode,
      settings?.show_confetti,
      settings?.show_secular_date,
      updateNotificationSettings,
    ],
  );

  const preview = useMemo(() => {
    if (!settings) {
      return null;
    }
    const { title, body } = buildReminderContent(settings, getDafDayDate(new Date(), settings));
    return { title, body };
  }, [settings]);

  const apply = useCallback(
    async (wanted: boolean) => {
      setBusy(true);
      try {
        const result = await resolveOnboardingPermission(wanted);
        persist(result.notificationsEnabled, hour, minute);
        setIssue(wanted && !result.notificationsEnabled ? 'permissionDenied' : null);
        await scheduleCurrentReminders(result.shouldSchedule);
      } catch (error) {
        captureException(error);
        persist(false, hour, minute);
        setIssue(wanted ? 'failed' : null);
      } finally {
        setBusy(false);
      }
    },
    [hour, minute, persist],
  );

  const toggle = useCallback(
    (nextEnabled: boolean) => persist(nextEnabled, hour, minute),
    [hour, minute, persist],
  );

  const restoreDefaults = useCallback(
    () => persist(true, ONBOARDING_DEFAULT_REMINDER.hour, ONBOARDING_DEFAULT_REMINDER.minute),
    [persist],
  );

  const saveTime = useCallback(
    (nextHour: number, nextMinute: number) => {
      persist(true, nextHour, nextMinute);
      setTimePickerVisible(false);
    },
    [persist],
  );

  const openTimePicker = useCallback(() => setTimePickerVisible(true), []);
  const closeTimePicker = useCallback(() => setTimePickerVisible(false), []);

  return {
    enabled,
    hour,
    minute,
    preview,
    issue,
    busy,
    timePickerVisible,
    apply,
    toggle,
    restoreDefaults,
    saveTime,
    openTimePicker,
    closeTimePicker,
  };
}
