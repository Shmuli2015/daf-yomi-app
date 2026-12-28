import {
  batchUpdatePersonalTrackRecords,
  getPersonalDailyGoals,
  getPersonalTrackRecords,
  setPersonalPaceConfig as persistPersonalPaceConfig,
  setPinnedPersonalMasechtot as persistPinnedPersonalMasechtot,
  setStudyFocusMode as persistStudyFocusMode,
  updatePersonalTrackRecord,
  upsertPersonalDailyGoal,
} from '../../db/database';
import { getDafDayDate } from '../../utils/dafDayBoundary';
import { getDateStr } from '../../utils/dafYomi';
import { resolveAmudMark } from '../../utils/dafStatus';
import {
  resolvePersonalAmudProgress,
  resolvePersonalAmudUnmark,
} from '../../utils/personalAmudProgress';
import { parsePersonalPaceConfig } from '../../utils/personalPaceConfig';
import { isPersonalTrackEnabled } from '../../utils/personalTrack';
import {
  addPinnedPersonalMasechet,
  promotePinnedPersonalMasechet,
  removePinnedPersonalMasechet,
} from '../../utils/pinnedPersonalMasechtot';
import {
  buildProgressCache,
  updateMasechetProgressInCache,
} from '../../utils/progressCache';
import { rescheduleStudyReminders } from '../../utils/rescheduleStudyReminders';
import { cancelExistingSnoozeReminders } from '../../utils/scheduleSnoozeReminder';
import { isPersonalOnlyMode } from '../../utils/studyFocusMode';
import {
  patchPersonalTrackRecordsList,
  rescheduleRemindersIfPersonalOnly,
} from '../storeHelpers';
import type { AppSliceCreator, PersonalTrackSlice } from '../types';

export const createPersonalTrackSlice: AppSliceCreator<PersonalTrackSlice> = (
  set,
  get,
) => {
  const commitSinglePersonalUpdate = (
    masechetEn: string,
    dafNum: number,
    status: 'learned' | 'partial' | 'none',
    amud: 'a' | 'b' | null,
    stopPoint?: string | null,
  ) => {
    const { personalTrackRecords, settings, history, recordByDate, progressCache } = get();
    const nextRecords = patchPersonalTrackRecordsList(
      personalTrackRecords,
      masechetEn,
      dafNum,
      status,
      amud,
      stopPoint,
    );
    const personalRecords = isPersonalTrackEnabled(settings) ? nextRecords : [];
    const cache = progressCache
      ? updateMasechetProgressInCache(
          progressCache,
          masechetEn,
          history,
          personalRecords,
          recordByDate,
          settings,
        )
      : buildProgressCache(history, personalRecords, recordByDate, settings);
    set({ personalTrackRecords: nextRecords, progressCache: cache });
    rescheduleRemindersIfPersonalOnly(settings);
  };

  return {
  personalTrackRecords: [],
  activePersonalMasechet: null,
  pinnedPersonalMasechtot: [],
  personalDailyGoals: [],

  refreshPersonalTrack: (masechetIdentifier?: string) => {
    const personalTrackRecords = getPersonalTrackRecords();
    const settings = get().settings;
    const personalRecords = isPersonalTrackEnabled(settings)
      ? personalTrackRecords
      : [];
    const { history, recordByDate, progressCache } = get();
    const cache =
      masechetIdentifier && progressCache
        ? updateMasechetProgressInCache(
            progressCache,
            masechetIdentifier,
            history,
            personalRecords,
            recordByDate,
            settings,
          )
        : buildProgressCache(history, personalRecords, recordByDate, settings);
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
    persistPinnedPersonalMasechtot(
      addPinnedPersonalMasechet(get().pinnedPersonalMasechtot, masechetEn),
    );
    get().refreshSettings();
    get().refreshPersonalTrack();
    rescheduleRemindersIfPersonalOnly(get().settings);
  },

  unpinPersonalMasechet: (masechetEn) => {
    persistPinnedPersonalMasechtot(
      removePinnedPersonalMasechet(get().pinnedPersonalMasechtot, masechetEn),
    );
    get().refreshSettings();
    get().refreshPersonalTrack();
    rescheduleRemindersIfPersonalOnly(get().settings);
  },

  promotePersonalMasechet: (masechetEn) => {
    persistPinnedPersonalMasechtot(
      promotePinnedPersonalMasechet(get().pinnedPersonalMasechtot, masechetEn),
    );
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
    persistPersonalPaceConfig({ ...config, queuedNextMasechet: null });
    persistPinnedPersonalMasechtot(
      promotePinnedPersonalMasechet(get().pinnedPersonalMasechtot, queued),
    );
    get().refreshSettings();
    get().refreshPersonalTrack();
    rescheduleRemindersIfPersonalOnly(get().settings);
    return true;
  },

  refreshPersonalDailyGoals: () => {
    set({ personalDailyGoals: getPersonalDailyGoals() });
  },

  savePersonalDailyGoal: (goal) => {
    upsertPersonalDailyGoal(goal);
    set({ personalDailyGoals: getPersonalDailyGoals() });
    const settings = get().settings;
    if (settings && isPersonalOnlyMode(settings)) {
      const todayStr = getDateStr(getDafDayDate(new Date(), settings));
      if (goal.status === 'done' && goal.date === todayStr) {
        void cancelExistingSnoozeReminders();
      }
      rescheduleRemindersIfPersonalOnly(settings);
    }
  },

  markPersonalAmudLearned: (masechetEn, dafNum, amud) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const existing = get().personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum,
    );
    const resolved = resolvePersonalAmudProgress({
      masechet: masechetEn,
      dafNum,
      existing,
      amud,
    });
    updatePersonalTrackRecord(masechetEn, dafNum, resolved.status, resolved.amud, null);
    commitSinglePersonalUpdate(masechetEn, dafNum, resolved.status, resolved.amud, null);
  },

  unmarkPersonalAmud: (masechetEn, dafNum, amud) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const existing = get().personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum,
    );
    const resolved = resolvePersonalAmudUnmark({ masechet: masechetEn, dafNum, existing, amud });
    updatePersonalTrackRecord(masechetEn, dafNum, resolved.status, resolved.amud);
    commitSinglePersonalUpdate(masechetEn, dafNum, resolved.status, resolved.amud);
  },

  togglePersonalDafLearned: (masechetEn, dafNum) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const { personalTrackRecords } = get();
    const existing = personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum,
    );
    const newStatus = existing?.status === 'learned' ? 'none' : 'learned';
    updatePersonalTrackRecord(masechetEn, dafNum, newStatus, null);
    commitSinglePersonalUpdate(masechetEn, dafNum, newStatus, null);
  },

  markPersonalDafLearned: (masechetEn, dafNum) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    updatePersonalTrackRecord(masechetEn, dafNum, 'learned', null);
    commitSinglePersonalUpdate(masechetEn, dafNum, 'learned', null);
  },

  markPersonalPartialAmud: (masechetEn, dafNum, amud) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const { personalTrackRecords } = get();
    const existing = personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum,
    );
    const resolved = resolveAmudMark(existing, amud);
    const paceUnit = parsePersonalPaceConfig(get().settings?.personal_pace_config).unit;
    const stopPointArg = paceUnit === 'amud' ? null : undefined;
    updatePersonalTrackRecord(
      masechetEn,
      dafNum,
      resolved.status,
      resolved.amud,
      stopPointArg,
    );
    commitSinglePersonalUpdate(masechetEn, dafNum, resolved.status, resolved.amud, stopPointArg);
  },

  setPersonalDafStopPoint: (masechetEn, dafNum, stopPoint) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    const cleanNote = stopPoint?.trim() || null;
    const { personalTrackRecords } = get();
    const existing = personalTrackRecords.find(
      (r) => r.masechet === masechetEn && r.daf_num === dafNum,
    );
    if (!cleanNote) {
      if (existing?.status === 'learned') {
        updatePersonalTrackRecord(masechetEn, dafNum, 'learned', null, null);
        commitSinglePersonalUpdate(masechetEn, dafNum, 'learned', null, null);
      } else if (existing?.amud) {
        updatePersonalTrackRecord(
          masechetEn,
          dafNum,
          'partial',
          existing.amud,
          null,
        );
        commitSinglePersonalUpdate(masechetEn, dafNum, 'partial', existing.amud, null);
      } else {
        updatePersonalTrackRecord(masechetEn, dafNum, 'none', null, null);
        commitSinglePersonalUpdate(masechetEn, dafNum, 'none', null, null);
      }
    } else {
      updatePersonalTrackRecord(
        masechetEn,
        dafNum,
        'partial',
        existing?.amud ?? null,
        cleanNote,
      );
      commitSinglePersonalUpdate(masechetEn, dafNum, 'partial', existing?.amud ?? null, cleanNote);
    }
  },

  setPersonalDafStudyStatus: (masechetEn, dafNum, status, amud = null) => {
    if (!isPersonalTrackEnabled(get().settings)) return;
    updatePersonalTrackRecord(masechetEn, dafNum, status, amud);
    commitSinglePersonalUpdate(masechetEn, dafNum, status, amud);
  },

  batchMarkPersonalDafim: (masechetEn, dafNums) => {
    if (!isPersonalTrackEnabled(get().settings) || dafNums.length === 0) return;
    batchUpdatePersonalTrackRecords(
      dafNums.map((dafNum) => ({
        masechet: masechetEn,
        dafNum,
        status: 'learned',
        amud: null,
      })),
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
      })),
    );
    get().refreshPersonalTrack(masechetEn);
  },

  batchCompletePersonalCatchUp: (items) => {
    if (!isPersonalTrackEnabled(get().settings) || items.length === 0) return;
    let records = get().personalTrackRecords;
    const updates: Array<{
      masechet: string;
      dafNum: number;
      status: 'learned' | 'partial';
      amud: 'a' | 'b' | null;
    }> = [];
    const completedAt = new Date().toISOString();

    for (const item of items) {
      const existing = records.find(
        (record) => record.masechet === item.masechetEn && record.daf_num === item.dafNum,
      );
      const resolved = item.amud
        ? resolvePersonalAmudProgress({
            masechet: item.masechetEn,
            dafNum: item.dafNum,
            existing,
            amud: item.amud,
          })
        : { status: 'learned' as const, amud: null };
      updates.push({
        masechet: item.masechetEn,
        dafNum: item.dafNum,
        status: resolved.status,
        amud: resolved.amud,
      });
      records = patchPersonalTrackRecordsList(
        records,
        item.masechetEn,
        item.dafNum,
        resolved.status,
        resolved.amud,
        resolved.status === 'learned' ? null : undefined,
      );
      upsertPersonalDailyGoal({
        date: item.dateStr,
        masechet: item.masechetEn,
        unit: item.unit,
        daf_num: item.dafNum,
        amud: item.amud,
        status: 'done',
        completedAt,
      });
    }

    batchUpdatePersonalTrackRecords(updates);
    get().refreshPersonalTrack();
    get().refreshPersonalDailyGoals();
    rescheduleRemindersIfPersonalOnly(get().settings);
  },
  };
};
