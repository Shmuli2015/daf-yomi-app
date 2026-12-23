import {
  batchUpdateDailyRecords,
  getAllRecords,
  getCompletedCycles,
  getDailyRecord,
  getPersonalDailyGoals,
  getPersonalTrackRecords,
  getSettings,
  updateDailyRecord,
} from '../../db/database';
import { getDafDayDate } from '../../utils/dafDayBoundary';
import { resolveAmudMark } from '../../utils/dafStatus';
import { getDafByDate, getDateStr } from '../../utils/dafYomi';
import { isPersonalTrackEnabled } from '../../utils/personalTrack';
import {
  buildProgressCache,
  updateMasechetProgressInCache,
} from '../../utils/progressCache';
import {
  derivePinnedState,
  historySlice,
  patchHistoryState,
  rescheduleRemindersIfDafYomi,
} from '../storeHelpers';
import type { AppSliceCreator, DafYomiSlice } from '../types';

export const createDafYomiSlice: AppSliceCreator<DafYomiSlice> = (set, get) => ({
  currentDate: new Date(),
  todayRecord: null,
  ...historySlice([]),
  todayDafText: '',
  todayMasechet: '',
  todayDafNum: '',
  todayMasechetEn: '',
  todayDafNumValue: 2,
  todayAmud: 'a',
  streak: 0,
  completedCyclesCount: 0,
  progressCache: null,
  isAppReady: false,

  setAppReady: (ready) => set({ isAppReady: ready }),

  refreshCompletedCyclesCount: () => {
    try {
      set({ completedCyclesCount: getCompletedCycles().length });
    } catch {
      set({ completedCyclesCount: 0 });
    }
  },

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
    const sliced = historySlice(history);
    const personalTrackRecords = getPersonalTrackRecords();
    const cache = buildProgressCache(
      history,
      isPersonalTrackEnabled(settings) ? personalTrackRecords : [],
      sliced.recordByDate,
      settings,
    );
    const dateStr = getDateStr(currentDate);
    const record = sliced.recordByDate.get(dateStr) || get().todayRecord;

    let completedCyclesCount = 0;
    try {
      completedCyclesCount = getCompletedCycles().length;
    } catch {
      completedCyclesCount = 0;
    }

    set({
      ...sliced,
      personalTrackRecords,
      progressCache: cache,
      streak: cache.streak,
      completedCyclesCount,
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
      current.recordByDate.size > 0
        ? current.recordByDate.get(dateStr) || null
        : current.history.length > 0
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
    const historyState =
      canPatch && patchedDates
        ? patchHistoryState(history, recordByDate, patchedDates)
        : historySlice(getAllRecords());
    const personalRecords = isPersonalTrackEnabled(settings)
      ? personalTrackRecords
      : [];
    const cache =
      masechetIdentifier && progressCache
        ? updateMasechetProgressInCache(
            progressCache,
            masechetIdentifier,
            historyState.history,
            personalRecords,
            historyState.recordByDate,
            settings,
          )
        : buildProgressCache(
            historyState.history,
            personalRecords,
            historyState.recordByDate,
            settings,
          );
    const dateStr = getDateStr(currentDate);
    const record = historyState.recordByDate.get(dateStr) || null;

    set({
      ...historyState,
      progressCache: cache,
      todayRecord: record,
      streak: cache.streak,
    });
  },

  markTodayAsLearned: () => {
    const { currentDate, todayMasechet, todayDafNum, settings } = get();
    const dateStr = getDateStr(currentDate);

    updateDailyRecord(dateStr, todayMasechet, todayDafNum, 'learned', 100, null);

    get().refreshHistory(todayMasechet, [dateStr]);
    rescheduleRemindersIfDafYomi(settings, [dateStr], true);
  },

  setDafStudyStatus: (dateStr, masechet, daf, status) => {
    updateDailyRecord(dateStr, masechet, daf, status, undefined, null);
    get().refreshHistory(masechet, [dateStr]);
    rescheduleRemindersIfDafYomi(get().settings, [dateStr], status === 'learned');
  },

  setDafStopPoint: (dateStr, masechet, daf, stopPoint) => {
    const cleanNote = stopPoint?.trim() || null;
    const state = get();
    const existing =
      state.recordByDate.get(dateStr) ||
      (state.recordByDate.size === 0 ? state.history.find((r) => r.date === dateStr) : undefined) ||
      getDailyRecord(dateStr);
    if (!cleanNote) {
      if (existing?.status === 'learned') {
        updateDailyRecord(dateStr, masechet, daf, 'learned', 100, null, null);
      } else if (existing?.amud) {
        updateDailyRecord(dateStr, masechet, daf, 'partial', 50, existing.amud, null);
      } else {
        updateDailyRecord(dateStr, masechet, daf, 'missed', 0, null, null);
      }
    } else {
      updateDailyRecord(
        dateStr,
        masechet,
        daf,
        'partial',
        50,
        existing?.amud ?? null,
        cleanNote,
      );
    }
    get().refreshHistory(masechet, [dateStr]);
  },

  markPartialAmud: (dateStr, masechet, daf, amud) => {
    const state = get();
    const existing =
      state.recordByDate.get(dateStr) ||
      (state.recordByDate.size === 0 ? state.history.find((r) => r.date === dateStr) : undefined) ||
      getDailyRecord(dateStr);
    const resolved = resolveAmudMark(existing, amud);
    updateDailyRecord(
      dateStr,
      masechet,
      daf,
      resolved.status,
      resolved.percentage,
      resolved.amud,
    );
    get().refreshHistory(masechet, [dateStr]);
    rescheduleRemindersIfDafYomi(get().settings, [dateStr], resolved.status === 'learned');
  },

  toggleAnyDafLearned: (dateStr: string, masechet: string, daf: string) => {
    const { recordByDate, history } = get();
    const existing =
      recordByDate.get(dateStr) ||
      (recordByDate.size === 0 ? history.find((r) => r.date === dateStr) : undefined) ||
      getDailyRecord(dateStr);
    const newStatus =
      existing?.status === 'learned' || existing?.status === 'partial'
        ? 'missed'
        : 'learned';

    updateDailyRecord(dateStr, masechet, daf, newStatus, undefined, null);
    get().refreshHistory(masechet, [dateStr]);
    rescheduleRemindersIfDafYomi(get().settings, [dateStr], newStatus === 'learned');
  },

  batchMarkDafim: (updates) => {
    batchUpdateDailyRecords(
      updates.map((u) => ({ ...u, status: 'learned' as const, amud: null })),
    );
    const firstMasechet = updates[0]?.masechet;
    const isSingleMasechet =
      firstMasechet !== undefined && updates.every((u) => u.masechet === firstMasechet);
    const updatedDates = updates.map((u) => u.dateStr);
    get().refreshHistory(
      isSingleMasechet ? firstMasechet : undefined,
      updatedDates,
    );
    rescheduleRemindersIfDafYomi(get().settings, updatedDates, true);
  },

  batchUnmarkDafim: (updates) => {
    batchUpdateDailyRecords(
      updates.map((u) => ({ ...u, status: 'missed' as const, amud: null })),
    );
    const firstMasechet = updates[0]?.masechet;
    const isSingleMasechet =
      firstMasechet !== undefined && updates.every((u) => u.masechet === firstMasechet);
    const updatedDates = updates.map((u) => u.dateStr);
    get().refreshHistory(
      isSingleMasechet ? firstMasechet : undefined,
      updatedDates,
    );
    rescheduleRemindersIfDafYomi(get().settings, updatedDates, false);
  },
});
