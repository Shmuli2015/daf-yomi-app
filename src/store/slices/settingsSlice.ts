import {
  ensureDafDayStartSchedulesFromCurrentHour as persistEnsureDafDayStartSchedules,
  getSettings,
  setDafDayStartMode as persistDafDayStartMode,
  setDafDayStartSchedules as persistDafDayStartSchedules,
  setDafDayStartTime as persistDafDayStartTime,
  setDismissedHalfDafTip as persistDismissedHalfDafTip,
  setGemaraNikud as persistGemaraNikud,
  setHapticsEnabled as persistHapticsEnabled,
  setKeepScreenAwake as persistKeepScreenAwake,
  setLastBackupAt as persistLastBackupAt,
  setNotificationOpensDaf as persistNotificationOpensDaf,
  setNotificationSoundEnabled as persistNotificationSoundEnabled,
  setReaderViewMode as persistReaderViewMode,
  setShowCalendarDaf as persistShowCalendarDaf,
  setShowChavrutaNotes as persistShowChavrutaNotes,
  setShowConfetti as persistShowConfetti,
  setShowPersonalTrackBanner as persistShowPersonalTrackBanner,
  setShowSecularDate as persistShowSecularDate,
  setShareAspectRatio as persistShareAspectRatio,
  setShareIncludeStoreLink as persistShareIncludeStoreLink,
  setShareIncludeText as persistShareIncludeText,
  setStoreReviewCardStatus as persistStoreReviewCardStatus,
  snoozeStoreReviewCard as persistSnoozeStoreReviewCard,
  setUpdateAutoPromptEnabled as persistUpdateAutoPromptSetting,
  updateReaderFontSize as persistReaderFontSize,
  updateReaderLineHeight as persistReaderLineHeight,
  updateReaderSpeechRate as persistReaderSpeechRate,
  updateReaderSpeechVoice as persistReaderSpeechVoice,
  updateReaderTheme as persistReaderTheme,
  updateSettings,
  updateThemeMode,
  completeOnboarding as persistCompleteOnboarding,
} from '../../db/database';
import { getDafDayDate } from '../../utils/dafDayBoundary';
import { getDateStr } from '../../utils/dafYomi';
import { isPersonalTrackEnabled } from '../../utils/personalTrack';
import { buildProgressCache } from '../../utils/progressCache';
import { derivePinnedState } from '../storeHelpers';
import type { AppSliceCreator, AppState, SettingsSlice } from '../types';

function syncAfterDafDayBoundaryChange(
  get: () => AppState,
  set: (partial: Partial<AppState>) => void,
  wasOnToday: boolean,
) {
  get().refreshSettings();
  const nextSettings = get().settings ?? getSettings();
  if (wasOnToday) {
    get().setCurrentDate(getDafDayDate(new Date(), nextSettings));
  }
  if (get().progressCache) {
    const cache = buildProgressCache(
      get().history,
      isPersonalTrackEnabled(nextSettings) ? get().personalTrackRecords : [],
      get().recordByDate,
      nextSettings,
    );
    set({ progressCache: cache, streak: cache.streak });
  }
}

export const createSettingsSlice: AppSliceCreator<SettingsSlice> = (
  set,
  get,
) => ({
  settings: null,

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
        get().recordByDate,
        settings,
      );
      patch.progressCache = cache;
      patch.streak = cache.streak;
    }

    set(patch);
  },

  updateNotificationSettings: (
    hour: number,
    minute: number,
    showSecular: boolean,
    showConfetti: boolean,
    notificationsEnabled: boolean,
    notifMode?: string,
    daySchedules?: string | null,
  ) => {
    updateSettings(
      hour,
      minute,
      showSecular,
      showConfetti,
      notificationsEnabled,
      notifMode,
      daySchedules,
    );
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
      return;
    }
    get().refreshSettings();
  },

  updateReaderTheme: (theme: string) => {
    persistReaderTheme(theme);
    const current = get().settings;
    if (current) {
      set({ settings: { ...current, reader_theme: theme } });
      return;
    }
    get().refreshSettings();
  },

  updateReaderLineHeight: (lineHeight: string) => {
    persistReaderLineHeight(lineHeight);
    const current = get().settings;
    if (current) {
      set({ settings: { ...current, reader_line_height: lineHeight } });
      return;
    }
    get().refreshSettings();
  },

  updateReaderSpeechRate: (rate: number) => {
    persistReaderSpeechRate(rate);
    get().refreshSettings();
  },

  updateReaderSpeechVoice: (voice: string) => {
    persistReaderSpeechVoice(voice);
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
    syncAfterDafDayBoundaryChange(get, set, wasOnToday);
  },

  setDafDayStartTime: (hour: number, minute: number) => {
    const previousSettings = get().settings ?? getSettings();
    const wasOnToday =
      getDateStr(get().currentDate) ===
      getDateStr(getDafDayDate(new Date(), previousSettings));
    persistDafDayStartTime(hour, minute);
    syncAfterDafDayBoundaryChange(get, set, wasOnToday);
  },

  setDafDayStartSchedules: (schedules) => {
    const previousSettings = get().settings ?? getSettings();
    const wasOnToday =
      getDateStr(get().currentDate) ===
      getDateStr(getDafDayDate(new Date(), previousSettings));
    persistDafDayStartSchedules(schedules);
    syncAfterDafDayBoundaryChange(get, set, wasOnToday);
  },

  markBackupExported: () => {
    persistLastBackupAt(new Date().toISOString());
    get().refreshSettings();
  },

  dismissHalfDafTip: () => {
    persistDismissedHalfDafTip();
    get().refreshSettings();
  },

  setStoreReviewCardStatus: (status) => {
    persistStoreReviewCardStatus(status);
    const current = get().settings;
    if (current) {
      set({
        settings: {
          ...current,
          store_review_card_status: status,
          store_review_card_snoozed_until: null,
        },
      });
      return;
    }
    get().refreshSettings();
  },

  snoozeStoreReviewCard: (untilIso) => {
    persistSnoozeStoreReviewCard(untilIso);
    const current = get().settings;
    if (current) {
      set({
        settings: {
          ...current,
          store_review_card_snoozed_until: untilIso,
        },
      });
      return;
    }
    get().refreshSettings();
  },

  setShareAspectRatio: (aspectRatio) => {
    persistShareAspectRatio(aspectRatio);
    const current = get().settings;
    if (current) {
      set({
        settings: {
          ...current,
          share_aspect_ratio: aspectRatio,
        },
      });
      return;
    }
    get().refreshSettings();
  },

  setShareIncludeText: (enabled) => {
    persistShareIncludeText(enabled);
    const current = get().settings;
    if (current) {
      set({
        settings: {
          ...current,
          share_include_text: enabled ? 1 : 0,
        },
      });
      return;
    }
    get().refreshSettings();
  },

  setShareIncludeStoreLink: (enabled) => {
    persistShareIncludeStoreLink(enabled);
    const current = get().settings;
    if (current) {
      set({
        settings: {
          ...current,
          share_include_store_link: enabled ? 1 : 0,
        },
      });
      return;
    }
    get().refreshSettings();
  },

  completeOnboarding: (installedVersion: string) => {
    persistCompleteOnboarding(installedVersion);
    get().refreshSettings();
  },
});
