import type { StateCreator } from 'zustand';
import type {
  DailyRecord,
  PersonalDailyGoalRecord,
  PersonalTrackRecord,
  SettingsRecord,
  StoreReviewCardStatus,
} from '../db/types';
import type { BackupData } from '../services/backup';
import type { DafDayStartDaySchedule } from '../utils/dafDayBoundary';
import type { AmudSide } from '../utils/dafStatus';
import type { PersonalPaceConfig } from '../utils/personalPaceConfig';
import type { ProgressCache } from '../utils/progressCache';
import type { ShareAspectRatio } from '../utils/shareAspectRatio';
import type { StudyFocusMode } from '../utils/studyFocusMode';

export interface DafYomiSlice {
  currentDate: Date;
  todayRecord: DailyRecord | null;
  history: DailyRecord[];
  recentHistoryKey: string;
  recordByDate: Map<string, DailyRecord>;
  todayDafText: string;
  todayMasechet: string;
  todayDafNum: string;
  todayMasechetEn: string;
  todayDafNumValue: number;
  todayAmud: 'a' | 'b';
  streak: number;
  completedCyclesCount: number;
  progressCache: ProgressCache | null;
  isAppReady: boolean;

  loadInitialData: () => void;
  loadProgressData: () => void;
  refreshCompletedCyclesCount: () => void;
  setAppReady: (ready: boolean) => void;
  refreshHistory: (masechetIdentifier?: string, patchedDates?: string[]) => void;
  setCurrentDate: (date: Date) => void;
  markTodayAsLearned: () => void;
  setDafStudyStatus: (
    dateStr: string,
    masechet: string,
    daf: string,
    status: 'learned' | 'partial' | 'missed',
  ) => void;
  setDafStopPoint: (
    dateStr: string,
    masechet: string,
    daf: string,
    stopPoint: string | null,
  ) => void;
  markPartialAmud: (
    dateStr: string,
    masechet: string,
    daf: string,
    amud: AmudSide,
  ) => void;
  toggleAnyDafLearned: (dateStr: string, masechet: string, daf: string) => void;
  batchMarkDafim: (updates: Array<{ dateStr: string; masechet: string; daf: string }>) => void;
  batchUnmarkDafim: (updates: Array<{ dateStr: string; masechet: string; daf: string }>) => void;
}

export interface PersonalTrackSlice {
  personalTrackRecords: PersonalTrackRecord[];
  activePersonalMasechet: string | null;
  pinnedPersonalMasechtot: string[];
  personalDailyGoals: PersonalDailyGoalRecord[];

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
    stopPoint: string | null,
  ) => void;
  setPersonalDafStudyStatus: (
    masechetEn: string,
    dafNum: number,
    status: 'learned' | 'partial' | 'none',
    amud?: AmudSide | null,
  ) => void;
  batchMarkPersonalDafim: (masechetEn: string, dafNums: number[]) => void;
  batchUnmarkPersonalDafim: (masechetEn: string, dafNums: number[]) => void;
  batchCompletePersonalCatchUp: (
    items: Array<{
      dateStr: string;
      masechetEn: string;
      dafNum: number;
      amud: 'a' | 'b' | null;
      unit: 'daf' | 'amud';
    }>,
  ) => void;
}

export interface SettingsSlice {
  settings: SettingsRecord | null;

  refreshSettings: () => void;
  updateNotificationSettings: (
    hour: number,
    minute: number,
    showSecular: boolean,
    showConfetti: boolean,
    notificationsEnabled: boolean,
    notifMode?: string,
    daySchedules?: string | null,
  ) => void;
  updateThemeMode: (themeMode: string) => void;
  updateReaderFontSize: (size: number) => void;
  updateReaderTheme: (theme: string) => void;
  updateReaderLineHeight: (lineHeight: string) => void;
  updateReaderSpeechRate: (rate: number) => void;
  updateReaderSpeechVoice: (voice: string) => void;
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
  setStoreReviewCardStatus: (status: StoreReviewCardStatus | null) => void;
  snoozeStoreReviewCard: (untilIso: string) => void;
  setShareAspectRatio: (aspectRatio: ShareAspectRatio) => void;
  setShareIncludeText: (enabled: boolean) => void;
  setShareIncludeStoreLink: (enabled: boolean) => void;
  completeOnboarding: (installedVersion: string) => void;
}

export interface BackupResetSlice {
  importBackup: (data: BackupData, mode: 'merge' | 'replace') => void;
  resetDafYomiState: () => void;
  resetPersonalTrackState: () => void;
  clearReaderPositionsState: () => void;
  resetAllState: () => void | Promise<void>;
  resetAppState: () => void | Promise<void>;
}

export type AppState = DafYomiSlice &
  PersonalTrackSlice &
  SettingsSlice &
  BackupResetSlice;

export type AppSliceCreator<T> = StateCreator<AppState, [], [], T>;
