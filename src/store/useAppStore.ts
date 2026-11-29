import { create } from 'zustand';
import {
  setNotificationOpensDaf as persistNotificationOpensDaf,
  setPinnedPersonalMasechtot as persistPinnedPersonalMasechtot,
  setStudyFocusMode as persistStudyFocusMode,
  setPersonalPaceConfig as persistPersonalPaceConfig,
  getPersonalDailyGoals,
  upsertPersonalDailyGoal,
} from '../db/database';
import type { PersonalDailyGoalRecord } from '../db/types';
import { isPersonalOnlyMode, type StudyFocusMode } from '../utils/studyFocusMode';
import { rescheduleStudyReminders } from '../utils/rescheduleStudyReminders';
import { parsePersonalPaceConfig, type PersonalPaceConfig } from '../utils/personalPaceConfig';
import { resolvePersonalAmudProgress, resolvePersonalAmudUnmark } from '../utils/personalAmudProgress';
import {
  addPinnedPersonalMasechet,
  parsePinnedPersonalMasechtot,
  promotePinnedPersonalMasechet,
  removePinnedPersonalMasechet,
} from '../utils/pinnedPersonalMasechtot';
import { getAllRecords, getDailyRecord, updateDailyRecord, batchUpdateDailyRecords, getSettings, updateSettings, updateThemeMode, updateReaderFontSize as persistReaderFontSize, updateReaderTheme as persistReaderTheme, setUpdateAutoPromptEnabled as persistUpdateAutoPromptSetting, setShowCalendarDaf as persistShowCalendarDaf, setShowSecularDate as persistShowSecularDate, setShowConfetti as persistShowConfetti, setDismissedHalfDafTip as persistDismissedHalfDafTip, setReaderViewMode as persistReaderViewMode, setShowChavrutaNotes as persistShowChavrutaNotes, setGemaraNikud as persistGemaraNikud, setHapticsEnabled as persistHapticsEnabled, setKeepScreenAwake as persistKeepScreenAwake, setLastBackupAt as persistLastBackupAt, setNotificationSoundEnabled as persistNotificationSoundEnabled, setDafDayStartMode as persistDafDayStartMode, setDafDayStartTime as persistDafDayStartTime, setDafDayStartSchedules as persistDafDayStartSchedules, ensureDafDayStartSchedulesFromCurrentHour as persistEnsureDafDayStartSchedules, importFullBackupTransaction, importRecords, replaceAllRecords, importSettingsFromBackup, getPersonalTrackRecords, updatePersonalTrackRecord, batchUpdatePersonalTrackRecords, setActivePersonalMasechet as persistActivePersonalMasechet, setShowPersonalTrackBanner as persistShowPersonalTrackBanner, replaceAllPersonalTrackRecords, mergePersonalTrackRecords, resetDB, resetDafYomiRecords, resetPersonalTrackRecords, clearAllReaderPositions, DailyRecord, SettingsRecord, PersonalTrackRecord } from '../db/database';
import type { BackupData } from '../services/backup';
import { getDafDayDate } from '../utils/dafDayBoundary';
import type { DafDayStartDaySchedule } from '../utils/dafDayBoundary';
import { getDafByDate, getDateStr } from '../utils/dafYomi';
import { buildRecentHistoryKey } from '../utils/last7Days';
import { scheduleNotifications } from '../utils/notifications';
import {
  reminderModeFromSettings,
  schedulesForReminderSettings,
} from '../utils/reminderSchedule';
import { buildProgressCache, updateMasechetProgressInCache, ProgressCache } from '../utils/progressCache';
import { resolveAmudMark, type AmudSide } from '../utils/dafStatus';
import { isPersonalTrackEnabled } from '../utils/personalTrack';
import { captureException } from '../services/sentry';

function rescheduleRemindersIfPersonalOnly(settings: SettingsRecord | null | undefined) {
  if (isPersonalOnlyMode(settings)) {
    void rescheduleStudyReminders();
  }
}

function derivePinnedState(settings: SettingsRecord | null | undefined) {
  const pinned = parsePinnedPersonalMasechtot(
    settings?.pinned_personal_masechtot,
    settings?.active_personal_masechet,
  );
  return {
    pinnedPersonalMasechtot: pinned,
    activePersonalMasechet: pinned[0] ?? null,
  };
}

function upsertHistoryRecord(history: DailyRecord[], record: DailyRecord): DailyRecord[] {
  const idx = history.findIndex((r) => r.date === record.date);
  if (idx >= 0) {
    const next = history.slice();
    next[idx] = record;
    return next;
  }
  const next = history.slice();
  let insertAt = next.findIndex((r) => r.date < record.date);
  if (insertAt === -1) insertAt = next.length;
  next.splice(insertAt, 0, record);
  return next;
}

function historySlice(history: DailyRecord[]) {
  const recordByDate = new Map<string, DailyRecord>();
  for (let i = 0; i < history.length; i += 1) {
    recordByDate.set(history[i].date, history[i]);
  }
  return {
    history,
    recentHistoryKey: buildRecentHistoryKey(history),
    recordByDate,
  };
}

function patchHistoryState(
  history: DailyRecord[],
  recordByDate: Map<string, DailyRecord>,
  dates: string[],
) {
  let nextHistory = history;
  const nextRecordByDate = new Map(recordByDate);
  for (const dateStr of dates) {
    const record = getDailyRecord(dateStr);
    if (record) {
      nextHistory = upsertHistoryRecord(nextHistory, record);
      nextRecordByDate.set(dateStr, record);
    } else {
      if (nextRecordByDate.has(dateStr) || nextHistory.some((r) => r.date === dateStr)) {
        nextHistory = nextHistory.filter((r) => r.date !== dateStr);
        nextRecordByDate.delete(dateStr);
      }
    }
  }
  return {
    history: nextHistory,
    recentHistoryKey: buildRecentHistoryKey(nextHistory),
    recordByDate: nextRecordByDate,
  };
}

interface AppState {
  currentDate: Date;
  todayRecord: DailyRecord | null;
  history: DailyRecord[];
  recentHistoryKey: string;
  recordByDate: Map<string, DailyRecord>;
  settings: SettingsRecord | null;
  todayDafText: string;
  todayMasechet: string;
  todayDafNum: string;
  todayMasechetEn: string;
  todayDafNumValue: number;
  todayAmud: 'a' | 'b';
  streak: number;
  progressCache: ProgressCache | null;
  isAppReady: boolean;
  
  personalTrackRecords: PersonalTrackRecord[];
  activePersonalMasechet: string | null;
  pinnedPersonalMasechtot: string[];
  personalDailyGoals: PersonalDailyGoalRecord[];

  loadInitialData: () => void;
  loadProgressData: () => void;
  setAppReady: (ready: boolean) => void;
  refreshHistory: (masechetIdentifier?: string, patchedDates?: string[]) => void;
  refreshSettings: () => void;
  refreshPersonalTrack: (masechetIdentifier?: string) => void;
  setActivePersonalMasechet: (masechetEn: string | null) => void;
  clearActivePersonalMasechet: () => void;
  pinPersonalMasechet: (masechetEn: string) => void;
  unpinPersonalMasechet: (masechetEn: string) => void;
  promotePersonalMasechet: (masechetEn: string) => void;
  setStudyFocusMode: (mode: StudyFocusMode) => void;
  setPersonalPaceConfig: (config: PersonalPaceConfig) => void;
  setQueuedNextPersonalMasechet: (masechetEn: string | null) => void;
  activateQueuedNextPersonalMasechet: () => boolean;
  refreshPersonalDailyGoals: () => void;
  savePersonalDailyGoal: (goal: PersonalDailyGoalRecord) => void;
  markPersonalAmudLearned: (masechetEn: string, dafNum: number, amud: AmudSide) => void;
  unmarkPersonalAmud: (masechetEn: string, dafNum: number, amud: AmudSide) => void;
  togglePersonalDafLearned: (masechetEn: string, dafNum: number) => void;
  markPersonalDafLearned: (masechetEn: string, dafNum: number) => void;
  markPersonalPartialAmud: (masechetEn: string, dafNum: number, amud: AmudSide) => void;
  setPersonalDafStopPoint: (
    masechetEn: string,
    dafNum: number,
    stopPoint: string | null
  ) => void;
  setPersonalDafStudyStatus: (
    masechetEn: string,
    dafNum: number,
    status: 'learned' | 'partial' | 'none',
    amud?: AmudSide | null
  ) => void;
  batchMarkPersonalDafim: (masechetEn: string, dafNums: number[]) => void;
  batchUnmarkPersonalDafim: (masechetEn: string, dafNums: number[]) => void;

  markTodayAsLearned: () => void;
  setDafStudyStatus: (
    dateStr: string,
    masechet: string,
    daf: string,
    status: 'learned' | 'partial' | 'missed'
  ) => void;
  setDafStopPoint: (
    dateStr: string,
    masechet: string,
    daf: string,
    stopPoint: string | null
  ) => void;
  markPartialAmud: (
    dateStr: string,
    masechet: string,
    daf: string,
    amud: AmudSide
  ) => void;
  toggleAnyDafLearned: (dateStr: string, masechet: string, daf: string) => void;
  batchMarkDafim: (updates: Array<{ dateStr: string; masechet: string; daf: string }>) => void;
  batchUnmarkDafim: (updates: Array<{ dateStr: string; masechet: string; daf: string }>) => void;
  updateNotificationSettings: (
    hour: number,
    minute: number,
    showSecular: boolean,
    showConfetti: boolean,
    notificationsEnabled: boolean,
    notifMode?: string,
    daySchedules?: string | null
  ) => void;

  updateThemeMode: (themeMode: string) => void;
  updateReaderFontSize: (size: number) => void;
  updateReaderTheme: (theme: string) => void;
  setUpdateAutoPromptEnabled: (enabled: boolean) => void;
  setShowCalendarDafEnabled: (enabled: boolean) => void;
  setShowSecularDateEnabled: (enabled: boolean) => void;
  setShowConfettiEnabled: (enabled: boolean) => void;
  setShowPersonalTrackBannerEnabled: (enabled: boolean) => void;
  setReaderViewMode: (mode: string) => void;
  setShowChavrutaNotesEnabled: (enabled: boolean) => void;
  setGemaraNikudEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setKeepScreenAwake: (enabled: boolean) => void;
  setNotificationSoundEnabled: (enabled: boolean) => void;
  setNotificationOpensDaf: (enabled: boolean) => void;
  setDafDayStartMode: (mode: string) => void;
  setDafDayStartTime: (hour: number, minute: number) => void;
  setDafDayStartSchedules: (schedules: DafDayStartDaySchedule[]) => void;
  markBackupExported: () => void;
  dismissHalfDafTip: () => void;
  setCurrentDate: (date: Date) => void;
  importBackup: (data: BackupData, mode: 'merge' | 'replace') => void;
  resetDafYomiState: () => void;
  resetPersonalTrackState: () => void;
  clearReaderPositionsState: () => void;
  resetAllState: () => void | Promise<void>;
  resetAppState: () => void | Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentDate: new Date(),
  todayRecord: null,
  ...historySlice([]),
  settings: null,
  todayDafText: '',
  todayMasechet: '',
  todayDafNum: '',
  todayMasechetEn: '',
  todayDafNumValue: 2,
  todayAmud: 'a',
  streak: 0,
  progressCache: null,
  isAppReady: false,

  personalTrackRecords: [],
  activePersonalMasechet: null,
  pinnedPersonalMasechtot: [],
  personalDailyGoals: [],

  setAppReady: (ready) => set({ isAppReady: ready }),

  loadInitialData: () => {
    const settings = getSettings();
    const date = getDafDayDate(new Date(), settings);
    const dateStr = getDateStr(date);
    const dafInfo = getDafByDate(date);
    const record = getDailyRecord(dateStr);

    set({
      currentDate: date,
      todayRecord: record,
      settings,
      ...derivePinnedState(settings),
      todayDafText: dafInfo.fullText,
      todayMasechet: dafInfo.masechet,
      todayDafNum: dafInfo.daf,
      todayMasechetEn: dafInfo.masechetEn,
      todayDafNumValue: dafInfo.dafNum,
      todayAmud: dafInfo.amud,
    });
  },

  loadProgressData: () => {
    if (get().progressCache) return;

    const { currentDate, settings } = get();
    const history = getAllRecords();
    const personalTrackRecords = getPersonalTrackRecords();
    const cache = buildProgressCache(
      history,
      isPersonalTrackEnabled(settings) ? personalTrackRecords : [],
    );
    const dateStr = getDateStr(currentDate);
    const record = history.find((r) => r.date === dateStr) || get().todayRecord;

    set({
      ...historySlice(history),
      personalTrackRecords,
      progressCache: cache,
      streak: cache.streak,
      todayRecord: record,
      personalDailyGoals: getPersonalDailyGoals(),
      ...derivePinnedState(settings),
    });
  },

  setCurrentDate: (date: Date) => {
    const dateStr = getDateStr(date);
    const dafInfo = getDafByDate(date);
    const current = get();
    const record =
      current.history.length > 0
        ? current.history.find((r) => r.date === dateStr) || null
        : getDailyRecord(dateStr);

    set({
      currentDate: date,
      todayRecord: record,
      todayDafText: dafInfo.fullText,
      todayMasechet: dafInfo.masechet,
      todayDafNum: dafInfo.daf,
      todayMasechetEn: dafInfo.masechetEn,
      todayDafNumValue: dafInfo.dafNum,
      todayAmud: dafInfo.amud,
    });
  },

  refreshHistory: (masechetIdentifier?: string, patchedDates?: string[]) => {
    const {
      currentDate,
      personalTrackRecords,
      settings,
      progressCache,
      history,
      recordByDate,
    } = get();
    const canPatch =
      Boolean(patchedDates) &&
      (patchedDates?.length ?? 0) > 0 &&
      history.length > 0 &&
      progressCache != null;
    const historyState = canPatch && patchedDates
      ? patchHistoryState(history, recordByDate, patchedDates)
      : historySlice(getAllRecords());
    const personalRecords = isPersonalTrackEnabled(settings) ? personalTrackRecords : [];
    const cache = masechetIdentifier && progressCache
      ? updateMasechetProgressInCache(
          progressCache,
          masechetIdentifier,
          historyState.history,
          personalRecords,
        )
      : buildProgressCache(historyState.history, personalRecords);
    const dateStr = getDateStr(currentDate);
    const record = historyState.recordByDate.get(dateStr) || null;

    set({
      ...historyState,
      progressCache: cache,
      todayRecord: record,
      streak: cache.streak
    });
  },

  refreshSettings: () => {
    const prevSettings = get().settings;
    const settings = getSettings();
    const prevEnabled = isPersonalTrackEnabled(prevSettings);
    const nextEnabled = isPersonalTrackEnabled(settings);
    const patch: Partial<AppState> = {
      settings,
      ...derivePinnedState(settings),
    };

    if (prevEnabled !== nextEnabled) {
      const cache = buildProgressCache(
        get().history,
        nextEnabled ? get().personalTrackRecords : [],
      );
      patch.progressCache = cache;
      patch.streak = cache.streak;
    }

    set(patch);
  },

  refreshPersonalTrack: (masechetIdentifier?: string) => {
    const personalTrackRecords = getPersonalTrackRecords();
    const personalRecords = isPersonalTrackEnabled(get().settings) ? personalTrackRecords : [];
    const cache = masechetIdentifier && get().progressCache
      ? updateMasechetProgressInCache(get().progressCache, masechetIdentifier, get().history, personalRecords)
      : buildProgressCache(get().history, personalRecords);
    set({ personalTrackRecords, progressCache: cache });
    if (masechetIdentifier) {
      rescheduleRemindersIfPersonalOnly(get().settings);
    }
  },

  setActivePersonalMasechet: (masechetEn) => {
    if (masechetEn) {
      get().pinPersonalMasechet(masechetEn);
      return;
    }
    get().clearActivePersonalMasechet();
  },

  clearActivePersonalMasechet: () => {
    persistPinnedPersonalMasechtot([]);
    const settings = get().settings;
    if (settings) {
      const config = parsePersonalPaceConfig(settings.personal_pace_config);
      if (config.queuedNextMasechet) {
        persistPersonalPaceConfig({ ...config, queuedNextMasechet: null });
      }
    }
    get().refreshSettings();
    get().refreshPersonalTrack();
    rescheduleRemindersIfPersonalOnly(get().settings);
  },

  pinPersonalMasechet: (masechetEn) => {
    persistPinnedPersonalMasechtot(addPinnedPersonalMasechet(get().pinnedPersonalMasechtot, masechetEn));
    get().refreshSettings();
    get().refreshPersonalTrack();
    rescheduleRemindersIfPersonalOnly(get().settings);
  },

  unpinPersonalMasechet: (masechetEn) => {
    persistPinnedPersonalMasechtot(removePinnedPersonalMasechet(get().pinnedPersonalMasechtot, masechetEn));
    get().refreshSettings();
    get().refreshPersonalTrack();
    rescheduleRemindersIfPersonalOnly(get().settings);
  },

  promotePersonalMasechet: (masechetEn) => {
    persistPinnedPersonalMasechtot(promotePinnedPersonalMasechet(get().pinnedPersonalMasechtot, masechetEn));
    get().refreshSettings();
    get().refreshPersonalTrack();
    rescheduleRemindersIfPersonalOnly(get().settings);
  },

  setStudyFocusMode: (mode) => {
    persistStudyFocusMode(mode);
    get().refreshSettings();
    get().refreshPersonalTrack();
    void rescheduleStudyReminders();
  },

  setPersonalPaceConfig: (config) => {
    persistPersonalPaceConfig(config);
    get().refreshSettings();
    rescheduleRemindersIfPersonalOnly(get().settings);
  },

  setQueuedNextPersonalMasechet: (masechetEn) => {
    const settings = get().settings;
    if (!settings) return;
    const config = parsePersonalPaceConfig(settings.personal_pace_config);
    const next = masechetEn?.trim() || null;
    if (config.queuedNextMasechet === next) return;
    get().setPersonalPaceConfig({ ...config, queuedNextMasechet: next });
  },

  activateQueuedNextPersonalMasechet: () => {
    const settings = get().settings;
    if (!settings) return false;
    const config = parsePersonalPaceConfig(settings.personal_pace_config);
    const queued = config.queuedNextMasechet;
    if (!queued) return false;
    get().setPersonalPaceConfig({ ...config, queuedNextMasechet: null });
    get().promotePersonalMasechet(queued);
    return true;
  },

  refreshPersonalDailyGoals: () => {
    set({ personalDailyGoals: getPersonalDailyGoals() });
  },

  savePersonalDailyGoal: (goal) => {
    upsertPersonalDailyGoal(goal);
    set({ personalDailyGoals: getPersonalDailyGoals() });
  },

  markPersonalAmudLearned: (masechetEn, dafNum, amud) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const existing = get().personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum,
    );
    const resolved = resolvePersonalAmudProgress({ masechet: masechetEn, dafNum, existing, amud });
    updatePersonalTrackRecord(masechetEn, dafNum, resolved.status, resolved.amud);
    get().refreshPersonalTrack(masechetEn);
  },

  unmarkPersonalAmud: (masechetEn, dafNum, amud) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const existing = get().personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum,
    );
    const resolved = resolvePersonalAmudUnmark({ existing, amud });
    updatePersonalTrackRecord(masechetEn, dafNum, resolved.status, resolved.amud);
    get().refreshPersonalTrack(masechetEn);
  },

  togglePersonalDafLearned: (masechetEn, dafNum) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const { personalTrackRecords } = get();
    const existing = personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum
    );
    const newStatus = existing?.status === 'learned' ? 'none' : 'learned';
    updatePersonalTrackRecord(masechetEn, dafNum, newStatus, null);
    get().refreshPersonalTrack(masechetEn);
  },

  markPersonalDafLearned: (masechetEn, dafNum) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    updatePersonalTrackRecord(masechetEn, dafNum, 'learned', null);
    get().refreshPersonalTrack(masechetEn);
  },

  markPersonalPartialAmud: (masechetEn, dafNum, amud) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const { personalTrackRecords } = get();
    const existing = personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum
    );
    const resolved = resolveAmudMark(existing, amud);
    updatePersonalTrackRecord(
      masechetEn,
      dafNum,
      resolved.status,
      resolved.amud
    );
    get().refreshPersonalTrack(masechetEn);
  },

  setPersonalDafStopPoint: (masechetEn, dafNum, stopPoint) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const cleanNote = stopPoint?.trim() || null;
    const { personalTrackRecords } = get();
    const existing = personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum
    );
    if (!cleanNote) {
      if (existing?.amud) {
        updatePersonalTrackRecord(masechetEn, dafNum, 'partial', existing.amud, null);
      } else {
        updatePersonalTrackRecord(masechetEn, dafNum, 'none', null, null);
      }
    } else {
      updatePersonalTrackRecord(masechetEn, dafNum, 'partial', existing?.amud ?? null, cleanNote);
    }
    get().refreshPersonalTrack(masechetEn);
  },

  setPersonalDafStudyStatus: (masechetEn, dafNum, status, amud = null) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    updatePersonalTrackRecord(masechetEn, dafNum, status, amud);
    get().refreshPersonalTrack(masechetEn);
  },

  batchMarkPersonalDafim: (masechetEn, dafNums) => {
    if (!isPersonalTrackEnabled(get().settings) || dafNums.length === 0) return;
    batchUpdatePersonalTrackRecords(
      dafNums.map((dafNum) => ({
        masechet: masechetEn,
        dafNum,
        status: 'learned',
        amud: null,
      }))
    );
    get().refreshPersonalTrack(masechetEn);
  },

  batchUnmarkPersonalDafim: (masechetEn, dafNums) => {
    if (!isPersonalTrackEnabled(get().settings) || dafNums.length === 0) return;
    batchUpdatePersonalTrackRecords(
      dafNums.map((dafNum) => ({
        masechet: masechetEn,
        dafNum,
        status: 'none',
        amud: null,
      }))
    );
    get().refreshPersonalTrack(masechetEn);
  },

  markTodayAsLearned: () => {
    const { currentDate, todayMasechet, todayDafNum } = get();
    const dateStr = getDateStr(currentDate);

    updateDailyRecord(dateStr, todayMasechet, todayDafNum, 'learned', 100, null);

    get().refreshHistory(todayMasechet, [dateStr]);
  },

  setDafStudyStatus: (dateStr, masechet, daf, status) => {
    updateDailyRecord(dateStr, masechet, daf, status, undefined, null);
    get().refreshHistory(masechet, [dateStr]);
  },

  setDafStopPoint: (dateStr, masechet, daf, stopPoint) => {
    const cleanNote = stopPoint?.trim() || null;
    const existing = getDailyRecord(dateStr) || get().history.find((r) => r.date === dateStr) || null;
    if (!cleanNote) {
      if (existing?.amud) {
        updateDailyRecord(dateStr, masechet, daf, 'partial', 50, existing.amud, null);
      } else {
        updateDailyRecord(dateStr, masechet, daf, 'missed', 0, null, null);
      }
    } else {
      updateDailyRecord(dateStr, masechet, daf, 'partial', 50, existing?.amud ?? null, cleanNote);
    }
    get().refreshHistory(masechet, [dateStr]);
  },

  markPartialAmud: (dateStr, masechet, daf, amud) => {
    const existing = getDailyRecord(dateStr) || get().history.find((r) => r.date === dateStr) || null;
    const resolved = resolveAmudMark(existing, amud);
    updateDailyRecord(
      dateStr,
      masechet,
      daf,
      resolved.status,
      resolved.percentage,
      resolved.amud
    );
    get().refreshHistory(masechet, [dateStr]);
  },

  toggleAnyDafLearned: (dateStr: string, masechet: string, daf: string) => {
    const { history } = get();
    const existing = history.find(r => r.date === dateStr) || getDailyRecord(dateStr);
    const newStatus =
      existing?.status === 'learned' || existing?.status === 'partial' ? 'missed' : 'learned';

    updateDailyRecord(dateStr, masechet, daf, newStatus, undefined, null);
    get().refreshHistory(masechet, [dateStr]);
  },

  batchMarkDafim: (updates) => {
    batchUpdateDailyRecords(
      updates.map(u => ({ ...u, status: 'learned' as const, amud: null }))
    );
    const masechetIdentifier = updates[0]?.masechet;
    get().refreshHistory(masechetIdentifier, updates.map((u) => u.dateStr));
  },

  batchUnmarkDafim: (updates) => {
    batchUpdateDailyRecords(
      updates.map(u => ({ ...u, status: 'missed' as const, amud: null }))
    );
    const masechetIdentifier = updates[0]?.masechet;
    get().refreshHistory(masechetIdentifier, updates.map((u) => u.dateStr));
  },

  updateNotificationSettings: (
    hour: number,
    minute: number,
    showSecular: boolean,
    showConfetti: boolean,
    notificationsEnabled: boolean,
    notifMode?: string,
    daySchedules?: string | null
  ) => {
    updateSettings(hour, minute, showSecular, showConfetti, notificationsEnabled, notifMode, daySchedules);
    get().refreshSettings();
  },

  updateThemeMode: (themeMode: string) => {
    updateThemeMode(themeMode);
    get().refreshSettings();
  },

  updateReaderFontSize: (size: number) => {
    persistReaderFontSize(size);
    const current = get().settings;
    if (current) {
      set({ settings: { ...current, reader_font_size: size } });
    }
    get().refreshSettings();
  },

  updateReaderTheme: (theme: string) => {
    persistReaderTheme(theme);
    const current = get().settings;
    if (current) {
      set({ settings: { ...current, reader_theme: theme } });
    }
    get().refreshSettings();
  },

  setUpdateAutoPromptEnabled: (enabled: boolean) => {
    persistUpdateAutoPromptSetting(enabled);
    get().refreshSettings();
  },

  setShowCalendarDafEnabled: (enabled: boolean) => {
    persistShowCalendarDaf(enabled);
    get().refreshSettings();
  },

  setShowSecularDateEnabled: (enabled: boolean) => {
    persistShowSecularDate(enabled);
    get().refreshSettings();
  },

  setShowConfettiEnabled: (enabled: boolean) => {
    persistShowConfetti(enabled);
    get().refreshSettings();
  },

  setShowPersonalTrackBannerEnabled: (enabled: boolean) => {
    persistShowPersonalTrackBanner(enabled);
    get().refreshSettings();
  },

  setReaderViewMode: (mode: string) => {
    persistReaderViewMode(mode);
    get().refreshSettings();
  },

  setShowChavrutaNotesEnabled: (enabled: boolean) => {
    persistShowChavrutaNotes(enabled);
    get().refreshSettings();
  },

  setGemaraNikudEnabled: (enabled: boolean) => {
    persistGemaraNikud(enabled);
    get().refreshSettings();
  },

  setHapticsEnabled: (enabled: boolean) => {
    persistHapticsEnabled(enabled);
    get().refreshSettings();
  },

  setKeepScreenAwake: (enabled: boolean) => {
    persistKeepScreenAwake(enabled);
    get().refreshSettings();
  },

  setNotificationSoundEnabled: (enabled: boolean) => {
    persistNotificationSoundEnabled(enabled);
    get().refreshSettings();
  },

  setNotificationOpensDaf: (enabled: boolean) => {
    persistNotificationOpensDaf(enabled);
    get().refreshSettings();
  },

  setDafDayStartMode: (mode: string) => {
    const previousSettings = get().settings ?? getSettings();
    const wasOnToday =
      getDateStr(get().currentDate) ===
      getDateStr(getDafDayDate(new Date(), previousSettings));
    persistDafDayStartMode(mode);
    if (mode === 'weekly') {
      persistEnsureDafDayStartSchedules();
    }
    get().refreshSettings();
    if (wasOnToday) {
      get().setCurrentDate(getDafDayDate(new Date(), get().settings ?? getSettings()));
    }
  },

  setDafDayStartTime: (hour: number, minute: number) => {
    const previousSettings = get().settings ?? getSettings();
    const wasOnToday =
      getDateStr(get().currentDate) ===
      getDateStr(getDafDayDate(new Date(), previousSettings));
    persistDafDayStartTime(hour, minute);
    get().refreshSettings();
    if (wasOnToday) {
      get().setCurrentDate(getDafDayDate(new Date(), get().settings ?? getSettings()));
    }
  },

  setDafDayStartSchedules: (schedules) => {
    const previousSettings = get().settings ?? getSettings();
    const wasOnToday =
      getDateStr(get().currentDate) ===
      getDateStr(getDafDayDate(new Date(), previousSettings));
    persistDafDayStartSchedules(schedules);
    get().refreshSettings();
    if (wasOnToday) {
      get().setCurrentDate(getDafDayDate(new Date(), get().settings ?? getSettings()));
    }
  },

  markBackupExported: () => {
    persistLastBackupAt(new Date().toISOString());
    get().refreshSettings();
  },

  dismissHalfDafTip: () => {
    persistDismissedHalfDafTip();
    get().refreshSettings();
  },

  importBackup: (data, mode) => {
    const wasPersonalOnly = isPersonalOnlyMode(get().settings);
    importFullBackupTransaction(data, mode);
    get().refreshHistory();
    get().refreshSettings();
    get().refreshPersonalTrack();
    set({ personalDailyGoals: getPersonalDailyGoals() });
    if (wasPersonalOnly || isPersonalOnlyMode(get().settings)) {
      void rescheduleStudyReminders();
    }
  },

  resetDafYomiState: () => {
    resetDafYomiRecords();
    const { personalTrackRecords, settings } = get();
    const cache = buildProgressCache([], isPersonalTrackEnabled(settings) ? personalTrackRecords : []);
    set({
      ...historySlice([]),
      todayRecord: null,
      streak: 0,
      progressCache: cache,
    });
  },

  resetPersonalTrackState: () => {
    resetPersonalTrackRecords();
    const { history } = get();
    const cache = buildProgressCache(history, []);
    set({
      personalTrackRecords: [],
      personalDailyGoals: [],
      activePersonalMasechet: null,
      pinnedPersonalMasechtot: [],
      progressCache: cache,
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
}));
