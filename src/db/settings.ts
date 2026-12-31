import { HALF_DAF_TIP_VERSION } from '../constants/halfDafTip';
import {
  clampDafDayStartTime,
  DAF_DAY_START_DEFAULT_HOUR,
  DAF_DAY_START_DEFAULT_MINUTE,
  normalizeDafDayStartMode,
  parseDafDayStartSchedules,
  schedulesFromSingleTime,
  type DafDayStartDaySchedule,
} from '../utils/dafDayBoundary';
import { normalizeAutoBackupInterval } from '../utils/autoBackupInterval';
import { normalizeAutoBackupIssue, type AutoBackupIssue } from '../utils/autoBackupIssue';
import {
  parsePinnedPersonalMasechtot,
  serializePinnedPersonalMasechtot,
} from '../utils/pinnedPersonalMasechtot';
import { parsePersonalPaceConfig, serializePersonalPaceConfig, type PersonalPaceConfig } from '../utils/personalPaceConfig';
import { DEFAULT_STUDY_FOCUS_MODE, normalizeStudyFocusMode, type StudyFocusMode } from '../utils/studyFocusMode';
import { clampReaderFontSize, READER_FONT_SIZE_DEFAULT } from '../utils/readerFontSize';
import {
  normalizeReaderLineHeight,
  READER_LINE_HEIGHT_DEFAULT,
} from '../utils/readerLineHeight';
import { clampReaderViewMode, READER_VIEW_MODE_DEFAULT } from '../utils/readerViewMode';
import { normalizeReaderSpeechRate, READER_SPEECH_RATE_DEFAULT } from '../utils/readerSpeechRate';
import { db } from './connection';
import {
  DEFAULT_SHARE_ASPECT_RATIO,
  normalizeShareAspectRatio,
  type ShareAspectRatio,
} from '../utils/shareAspectRatio';
import {
  ensureReaderFontSizeColumn,
  ensureReaderLineHeightColumn,
  ensureReaderThemeColumn,
  ensureSharePreferencesColumns,
} from './migrations';
import type { SettingsRecord, StoreReviewCardStatus } from './types';

export function applyNewInstallConvenienceDefaults() {
  db.runSync(
    'UPDATE settings SET show_calendar_daf = 1, notification_opens_daf = 1 WHERE id = 1',
  );
}

export function getSettings(): SettingsRecord {
  ensureReaderFontSizeColumn();
  ensureSharePreferencesColumns();
  let row = db.getFirstSync('SELECT * FROM settings WHERE id = 1') as SettingsRecord | null;
  if (!row) {
    db.runSync(
      'INSERT INTO settings (id, notification_hour, notification_minute, reader_font_size) VALUES (1, 7, 30, ?)',
      [READER_FONT_SIZE_DEFAULT],
    );
    applyNewInstallConvenienceDefaults();
    row = db.getFirstSync('SELECT * FROM settings WHERE id = 1') as SettingsRecord | null;
  }
  if (!row) {
    return createDefaultSettingsRecord();
  }
  return normalizeSettingsRecord(row);
}

export function createDefaultSettingsRecord(): SettingsRecord {
  return {
    id: 1,
    notification_hour: 7,
    notification_minute: 30,
    show_secular_date: 1,
    show_confetti: 1,
    notifications_enabled: 1,
    notif_mode: 'daily',
    day_schedules: null,
    theme_mode: 'system',
    last_update_check_at: null,
    dismissed_update_version: null,
    update_auto_prompt_enabled: 1,
    study_link_mode: 'both',
    show_calendar_daf: 1,
    dismissed_half_daf_tip: 0,
    active_personal_masechet: null,
    pinned_personal_masechtot: null,
    show_personal_track_banner: 1,
    study_focus_mode: DEFAULT_STUDY_FOCUS_MODE,
    personal_pace_config: null,
    reader_font_size: READER_FONT_SIZE_DEFAULT,
    seen_app_version: null,
    onboarding_completed: 0,
    store_migration_snooze_until: null,
    reader_view_mode: READER_VIEW_MODE_DEFAULT,
    show_chavruta_notes: 1,
    gemara_nikud: 1,
    haptics_enabled: 1,
    keep_screen_awake: 1,
    last_backup_at: null,
    notification_sound_enabled: 1,
    notification_opens_daf: 1,
    daf_day_start_mode: 'midnight',
    daf_day_start_hour: DAF_DAY_START_DEFAULT_HOUR,
    daf_day_start_minute: DAF_DAY_START_DEFAULT_MINUTE,
    daf_day_start_schedules: null,
    last_store_review_prompt_at: null,
    store_review_streak7_prompted: 0,
    store_review_learned5_prompted: 0,
    store_review_card_status: null,
    store_review_card_snoozed_until: null,
    reader_theme: 'system',
    reader_line_height: READER_LINE_HEIGHT_DEFAULT,
    reader_speech_rate: READER_SPEECH_RATE_DEFAULT,
    reader_speech_voice: null,
    auto_backup_enabled: 0,
    auto_backup_interval: 'weekly',
    auto_backup_file_uri: null,
    auto_backup_previous_file_uri: null,
    auto_backup_directory_uri: null,
    auto_backup_failed: 0,
    auto_backup_issue: null,
    share_aspect_ratio: DEFAULT_SHARE_ASPECT_RATIO,
    share_include_text: 1,
    share_include_store_link: 1,
  };
}

function normalizeSettingsRecord(row: SettingsRecord): SettingsRecord {
  const clampedStart = clampDafDayStartTime(
    Number(row.daf_day_start_hour),
    Number(row.daf_day_start_minute),
  );
  const schedules = parseDafDayStartSchedules(
    row.daf_day_start_schedules,
    clampedStart.hour,
    clampedStart.minute,
  );
  return {
    ...createDefaultSettingsRecord(),
    ...row,
    pinned_personal_masechtot: serializePinnedPersonalMasechtot(
      parsePinnedPersonalMasechtot(row.pinned_personal_masechtot, row.active_personal_masechet),
    ),
    study_focus_mode: normalizeStudyFocusMode(row.study_focus_mode),
    personal_pace_config: serializePersonalPaceConfig(
      parsePersonalPaceConfig(row.personal_pace_config),
    ),
    reader_font_size: clampReaderFontSize(Number(row.reader_font_size)),
    reader_view_mode: clampReaderViewMode(row.reader_view_mode),
    show_chavruta_notes: row.show_chavruta_notes === 0 ? 0 : 1,
    gemara_nikud: row.gemara_nikud === 0 ? 0 : 1,
    haptics_enabled: row.haptics_enabled === 0 ? 0 : 1,
    keep_screen_awake: row.keep_screen_awake === 0 ? 0 : 1,
    notification_sound_enabled: row.notification_sound_enabled === 0 ? 0 : 1,
    notification_opens_daf: row.notification_opens_daf === 1 ? 1 : 0,
    daf_day_start_mode: normalizeDafDayStartMode(row.daf_day_start_mode),
    daf_day_start_hour: clampedStart.hour,
    daf_day_start_minute: clampedStart.minute,
    daf_day_start_schedules: JSON.stringify(schedules),
    store_review_streak7_prompted: row.store_review_streak7_prompted === 1 ? 1 : 0,
    store_review_learned5_prompted: row.store_review_learned5_prompted === 1 ? 1 : 0,
    reader_theme: row.reader_theme || 'system',
    reader_line_height: normalizeReaderLineHeight(row.reader_line_height),
    reader_speech_rate: normalizeReaderSpeechRate(row.reader_speech_rate),
    reader_speech_voice: row.reader_speech_voice || null,
    auto_backup_enabled: row.auto_backup_enabled === 1 ? 1 : 0,
    auto_backup_interval: normalizeAutoBackupInterval(row.auto_backup_interval),
    auto_backup_file_uri: row.auto_backup_file_uri || null,
    auto_backup_previous_file_uri: row.auto_backup_previous_file_uri || null,
    auto_backup_directory_uri: row.auto_backup_directory_uri || null,
    auto_backup_failed: row.auto_backup_failed === 1 ? 1 : 0,
    auto_backup_issue: normalizeAutoBackupIssue(row.auto_backup_issue),
    share_aspect_ratio: normalizeShareAspectRatio(row.share_aspect_ratio),
    share_include_text: row.share_include_text === 0 ? 0 : 1,
    share_include_store_link: row.share_include_store_link === 0 ? 0 : 1,
    onboarding_completed: row.onboarding_completed === 1 ? 1 : 0,
  };
}

export function updateSettings(
  hour: number,
  minute: number,
  showSecular: boolean,
  showConfetti: boolean,
  notificationsEnabled: boolean,
  notifMode: string = 'daily',
  daySchedules: string | null = null
) {
  db.runSync(
    'UPDATE settings SET notification_hour = ?, notification_minute = ?, show_secular_date = ?, show_confetti = ?, notifications_enabled = ?, notif_mode = ?, day_schedules = ? WHERE id = 1',
    [hour, minute, showSecular ? 1 : 0, showConfetti ? 1 : 0, notificationsEnabled ? 1 : 0, notifMode, daySchedules]
  );
}

export function updateThemeMode(themeMode: string) {
  db.runSync('UPDATE settings SET theme_mode = ? WHERE id = 1', [themeMode]);
}

export function updateReaderFontSize(size: number) {
  const next = clampReaderFontSize(size);
  ensureReaderFontSizeColumn();
  const result = db.runSync('UPDATE settings SET reader_font_size = ? WHERE id = 1', [next]);
  if (result.changes === 0) {
    db.runSync(
      'INSERT INTO settings (id, notification_hour, notification_minute, reader_font_size) VALUES (1, 7, 30, ?)',
      [next],
    );
  }
}

export function updateReaderTheme(theme: string) {
  ensureReaderThemeColumn();
  db.runSync('UPDATE settings SET reader_theme = ? WHERE id = 1', [theme]);
}

export function updateReaderLineHeight(lineHeight: string) {
  ensureReaderLineHeightColumn();
  db.runSync('UPDATE settings SET reader_line_height = ? WHERE id = 1', [
    normalizeReaderLineHeight(lineHeight),
  ]);
}

export function updateReaderSpeechRate(rate: number) {
  db.runSync('UPDATE settings SET reader_speech_rate = ? WHERE id = 1', [
    normalizeReaderSpeechRate(rate),
  ]);
}

export function updateReaderSpeechVoice(voice: string) {
  db.runSync('UPDATE settings SET reader_speech_voice = ? WHERE id = 1', [voice]);
}

export function touchLastUpdateCheckAt() {
  db.runSync('UPDATE settings SET last_update_check_at = ? WHERE id = 1', [
    new Date().toISOString(),
  ]);
}

export function setDismissedUpdateVersion(version: string | null) {
  db.runSync('UPDATE settings SET dismissed_update_version = ? WHERE id = 1', [version]);
}

export function setSeenAppVersion(version: string) {
  db.runSync('UPDATE settings SET seen_app_version = ? WHERE id = 1', [version]);
}

export function setOnboardingCompleted(completed: boolean) {
  db.runSync('UPDATE settings SET onboarding_completed = ? WHERE id = 1', [completed ? 1 : 0]);
}

export function completeOnboarding(installedVersion: string) {
  db.runSync(
    'UPDATE settings SET onboarding_completed = 1, seen_app_version = ? WHERE id = 1',
    [installedVersion],
  );
}

export function setStoreMigrationSnoozeUntil(iso: string | null) {
  db.runSync('UPDATE settings SET store_migration_snooze_until = ? WHERE id = 1', [iso]);
}

export function setUpdateAutoPromptEnabled(enabled: boolean) {
  db.runSync('UPDATE settings SET update_auto_prompt_enabled = ? WHERE id = 1', [
    enabled ? 1 : 0,
  ]);
}

export function setShowCalendarDaf(enabled: boolean) {
  db.runSync('UPDATE settings SET show_calendar_daf = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setShowSecularDate(enabled: boolean) {
  db.runSync('UPDATE settings SET show_secular_date = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setShowConfetti(enabled: boolean) {
  db.runSync('UPDATE settings SET show_confetti = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setReaderViewMode(mode: string) {
  db.runSync('UPDATE settings SET reader_view_mode = ? WHERE id = 1', [clampReaderViewMode(mode)]);
}

export function setShowChavrutaNotes(enabled: boolean) {
  db.runSync('UPDATE settings SET show_chavruta_notes = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setGemaraNikud(enabled: boolean) {
  db.runSync('UPDATE settings SET gemara_nikud = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setHapticsEnabled(enabled: boolean) {
  db.runSync('UPDATE settings SET haptics_enabled = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setKeepScreenAwake(enabled: boolean) {
  db.runSync('UPDATE settings SET keep_screen_awake = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setLastBackupAt(iso: string) {
  db.runSync('UPDATE settings SET last_backup_at = ? WHERE id = 1', [iso]);
}

export function setAutoBackupEnabled(enabled: boolean) {
  db.runSync('UPDATE settings SET auto_backup_enabled = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setAutoBackupInterval(interval: string) {
  db.runSync('UPDATE settings SET auto_backup_interval = ? WHERE id = 1', [
    normalizeAutoBackupInterval(interval),
  ]);
}

export function saveAutoBackupLocation(
  currentUri: string,
  previousUri: string | null,
  directoryUri: string | null,
  enable = true,
) {
  if (enable) {
    db.runSync(
      'UPDATE settings SET auto_backup_file_uri = ?, auto_backup_previous_file_uri = ?, auto_backup_directory_uri = ?, auto_backup_enabled = 1, auto_backup_failed = 0, auto_backup_issue = NULL WHERE id = 1',
      [currentUri, previousUri, directoryUri],
    );
    return;
  }
  db.runSync(
    'UPDATE settings SET auto_backup_file_uri = ?, auto_backup_previous_file_uri = ?, auto_backup_directory_uri = ?, auto_backup_failed = 0, auto_backup_issue = NULL WHERE id = 1',
    [currentUri, previousUri, directoryUri],
  );
}

export function setAutoBackupFailed(failed: boolean) {
  db.runSync(
    'UPDATE settings SET auto_backup_failed = ?, auto_backup_issue = ? WHERE id = 1',
    [failed ? 1 : 0, failed ? 'failed' : null],
  );
}

export function setAutoBackupIssue(issue: AutoBackupIssue | null) {
  const failed = issue === 'failed' || issue === 'missing' || issue === 'missing_previous';
  db.runSync(
    'UPDATE settings SET auto_backup_issue = ?, auto_backup_failed = ? WHERE id = 1',
    [issue, failed ? 1 : 0],
  );
}

export function markStoreReviewPrompted(reason: 'siyum' | 'streak7' | 'learned5') {
  const nowIso = new Date().toISOString();
  if (reason === 'streak7') {
    db.runSync(
      'UPDATE settings SET last_store_review_prompt_at = ?, store_review_streak7_prompted = 1 WHERE id = 1',
      [nowIso],
    );
    return;
  }
  if (reason === 'learned5') {
    db.runSync(
      'UPDATE settings SET last_store_review_prompt_at = ?, store_review_learned5_prompted = 1 WHERE id = 1',
      [nowIso],
    );
    return;
  }
  db.runSync('UPDATE settings SET last_store_review_prompt_at = ? WHERE id = 1', [nowIso]);
}

export function setStoreReviewCardStatus(status: StoreReviewCardStatus | null) {
  db.runSync(
    'UPDATE settings SET store_review_card_status = ?, store_review_card_snoozed_until = NULL WHERE id = 1',
    [status],
  );
}

export function snoozeStoreReviewCard(untilIso: string) {
  db.runSync(
    'UPDATE settings SET store_review_card_snoozed_until = ? WHERE id = 1',
    [untilIso],
  );
}

export function setNotificationSoundEnabled(enabled: boolean) {
  db.runSync('UPDATE settings SET notification_sound_enabled = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setNotificationOpensDaf(enabled: boolean) {
  db.runSync('UPDATE settings SET notification_opens_daf = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setDafDayStartMode(mode: string) {
  db.runSync('UPDATE settings SET daf_day_start_mode = ? WHERE id = 1', [
    normalizeDafDayStartMode(mode),
  ]);
}

export function setDafDayStartTime(hour: number, minute: number) {
  const clamped = clampDafDayStartTime(hour, minute);
  db.runSync(
    'UPDATE settings SET daf_day_start_hour = ?, daf_day_start_minute = ? WHERE id = 1',
    [clamped.hour, clamped.minute],
  );
}

export function setDafDayStartSchedules(schedules: DafDayStartDaySchedule[]) {
  const current = getSettings();
  const normalized = parseDafDayStartSchedules(
    schedules,
    current.daf_day_start_hour,
    current.daf_day_start_minute,
  );
  db.runSync('UPDATE settings SET daf_day_start_schedules = ? WHERE id = 1', [
    JSON.stringify(normalized),
  ]);
}

export function ensureDafDayStartSchedulesFromCurrentHour() {
  const raw = db.getFirstSync('SELECT daf_day_start_schedules, daf_day_start_hour, daf_day_start_minute FROM settings WHERE id = 1') as {
    daf_day_start_schedules: string | null;
    daf_day_start_hour: number;
    daf_day_start_minute: number;
  } | null;
  if (raw?.daf_day_start_schedules) return;
  const hour = raw?.daf_day_start_hour ?? DAF_DAY_START_DEFAULT_HOUR;
  const minute = raw?.daf_day_start_minute ?? DAF_DAY_START_DEFAULT_MINUTE;
  db.runSync('UPDATE settings SET daf_day_start_schedules = ? WHERE id = 1', [
    JSON.stringify(schedulesFromSingleTime(hour, minute)),
  ]);
}

export function setDismissedHalfDafTip(version: number = HALF_DAF_TIP_VERSION) {
  db.runSync('UPDATE settings SET dismissed_half_daf_tip = ? WHERE id = 1', [version]);
}

export function setPinnedPersonalMasechtot(masechtot: string[]) {
  const normalized = parsePinnedPersonalMasechtot(serializePinnedPersonalMasechtot(masechtot));
  db.runSync(
    'UPDATE settings SET pinned_personal_masechtot = ?, active_personal_masechet = ? WHERE id = 1',
    [serializePinnedPersonalMasechtot(normalized), normalized[0] ?? null],
  );
}

export function setActivePersonalMasechet(masechetEn: string | null) {
  setPinnedPersonalMasechtot(masechetEn ? [masechetEn] : []);
}

export function setShowPersonalTrackBanner(enabled: boolean) {
  db.runSync('UPDATE settings SET show_personal_track_banner = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setStudyFocusMode(mode: StudyFocusMode) {
  db.runSync('UPDATE settings SET study_focus_mode = ? WHERE id = 1', [normalizeStudyFocusMode(mode)]);
}

export function setPersonalPaceConfig(config: PersonalPaceConfig) {
  db.runSync('UPDATE settings SET personal_pace_config = ? WHERE id = 1', [
    serializePersonalPaceConfig(config),
  ]);
}

export function setShareAspectRatio(aspectRatio: ShareAspectRatio) {
  ensureSharePreferencesColumns();
  db.runSync('UPDATE settings SET share_aspect_ratio = ? WHERE id = 1', [
    normalizeShareAspectRatio(aspectRatio),
  ]);
}

export function setShareIncludeText(enabled: boolean) {
  ensureSharePreferencesColumns();
  db.runSync('UPDATE settings SET share_include_text = ? WHERE id = 1', [enabled ? 1 : 0]);
}

export function setShareIncludeStoreLink(enabled: boolean) {
  ensureSharePreferencesColumns();
  db.runSync('UPDATE settings SET share_include_store_link = ? WHERE id = 1', [enabled ? 1 : 0]);
}
