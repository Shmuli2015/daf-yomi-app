import {
  clearAllReaderPositions,
  getPersonalDailyGoals,
  getSettings,
  importFullBackupTransaction,
  resetDB,
  resetDafYomiRecords,
  resetPersonalTrackRecords,
} from '../../db/database';
import { captureException } from '../../services/sentry';
import { getDafDayDate } from '../../utils/dafDayBoundary';
import { getDafByDate } from '../../utils/dafYomi';
import { scheduleNotifications } from '../../utils/notifications';
import { isPersonalTrackEnabled } from '../../utils/personalTrack';
import { buildProgressCache } from '../../utils/progressCache';
import {
  reminderModeFromSettings,
  schedulesForReminderSettings,
} from '../../utils/reminderSchedule';
import { rescheduleStudyReminders } from '../../utils/rescheduleStudyReminders';
import { isPersonalOnlyMode } from '../../utils/studyFocusMode';
import { historySlice } from '../storeHelpers';
import type { AppSliceCreator, BackupResetSlice } from '../types';

export const createBackupResetSlice: AppSliceCreator<BackupResetSlice> = (
  set,
  get,
) => ({
  importBackup: (data, mode) => {
    const wasPersonalOnly = isPersonalOnlyMode(get().settings);
    importFullBackupTransaction(data, mode);
    get().refreshSettings();
    get().refreshPersonalTrack();
    get().refreshHistory();
    get().refreshCompletedCyclesCount();
    set({ personalDailyGoals: getPersonalDailyGoals() });
    if (wasPersonalOnly !== isPersonalOnlyMode(get().settings) && mode !== 'replace') {
      void rescheduleStudyReminders();
    }
  },

  resetDafYomiState: () => {
    resetDafYomiRecords();
    const { personalTrackRecords, settings } = get();
    const cache = buildProgressCache(
      [],
      isPersonalTrackEnabled(settings) ? personalTrackRecords : [],
    );
    set({
      ...historySlice([]),
      todayRecord: null,
      streak: 0,
      progressCache: cache,
    });
  },

  resetPersonalTrackState: () => {
    resetPersonalTrackRecords();
    get().refreshSettings();
    const { history, recordByDate, settings } = get();
    const cache = buildProgressCache(history, [], recordByDate, settings);
    set({
      personalTrackRecords: [],
      personalDailyGoals: [],
      activePersonalMasechet: null,
      pinnedPersonalMasechtot: [],
      progressCache: cache,
      streak: cache.streak,
    });
  },

  clearReaderPositionsState: () => {
    clearAllReaderPositions();
  },

  resetAllState: async () => {
    resetDB();
    const settings = getSettings();
    const today = getDafDayDate(new Date(), settings);
    const dafInfo = getDafByDate(today);
    const cache = buildProgressCache([], []);
    set({
      currentDate: today,
      todayRecord: null,
      ...historySlice([]),
      settings,
      personalTrackRecords: [],
      personalDailyGoals: [],
      activePersonalMasechet: null,
      pinnedPersonalMasechtot: [],
      todayDafText: dafInfo.fullText,
      todayMasechet: dafInfo.masechet,
      todayDafNum: dafInfo.daf,
      todayMasechetEn: dafInfo.masechetEn,
      todayDafNumValue: dafInfo.dafNum,
      todayAmud: dafInfo.amud,
      streak: 0,
      completedCyclesCount: 0,
      progressCache: cache,
    });
    try {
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
  },

  resetAppState: () => {
    return get().resetAllState();
  },
});
