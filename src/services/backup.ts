import Constants from 'expo-constants';
import { format, parseISO } from 'date-fns';
import { he } from 'date-fns/locale/he';
import { Directory, File } from 'expo-file-system';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import {
  getAllRecords,
  getSettings,
  getPersonalTrackRecords,
  getPersonalDailyGoals,
  getAllReaderPositions,
  getCompletedCycles,
  type CompletedCycleRecord,
  type DailyRecord,
  type SettingsRecord,
  type StoreReviewCardStatus,
  type PersonalTrackRecord,
  type PersonalDailyGoalRecord,
  type ReaderPositionRecord,
} from '../db/database';
import { toFileSharingUrl } from '../utils/shareProgressImage';
import { normalizeAutoBackupInterval } from '../utils/autoBackupInterval';
import { clampReaderFontSize, READER_FONT_SIZE_DEFAULT } from '../utils/readerFontSize';
import { normalizeReaderLineHeight } from '../utils/readerLineHeight';
import { normalizeReaderSpeechRate } from '../utils/readerSpeechRate';
import { normalizeShareAspectRatio } from '../utils/shareAspectRatio';
import { parsePersonalPaceConfig, serializePersonalPaceConfig } from '../utils/personalPaceConfig';
import { normalizeStudyFocusMode } from '../utils/studyFocusMode';
import {
  computeBackupDocumentChecksum,
  verifyBackupDocumentChecksum,
} from '../utils/backupChecksum';
import { normalizeDafDayStartMode } from '../utils/dafDayBoundary';
import { clampReaderViewMode } from '../utils/readerViewMode';
import { reminderModeFromSettings } from '../utils/reminderScheduleParse';
import {
  backupHasExistingAppUse,
  resolveOnboardingCompletedFromBackup,
} from '../utils/onboarding';

export const CURRENT_BACKUP_VERSION = 3;
export const MAX_BACKUP_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_BACKUP_RECORDS = 15_000;
const MAX_BACKUP_READER_POSITIONS = 300;
const MAX_BACKUP_COMPLETED_CYCLES = 200;

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_THEME_MODES = new Set(['system', 'light', 'dark']);
const ALLOWED_READER_THEMES = new Set(['system', 'light', 'dark', 'sepia']);
const ALLOWED_STUDY_LINK_MODES = new Set(['both', 'text', 'audio', 'none']);
const MAX_SETTING_SHORT_STRING = 200;
const MAX_SETTING_JSON_STRING = 4096;

export type BackupRecord = Omit<DailyRecord, 'id'>;
export type BackupSettings = Omit<SettingsRecord, 'id'>;

export type BackupData = {
  backupVersion: number;
  exportedAt: string;
  appVersion: string;
  records: BackupRecord[];
  settings: BackupSettings;
  personalTrackRecords?: PersonalTrackRecord[];
  personalDailyGoals?: PersonalDailyGoalRecord[];
  readerPositions?: ReaderPositionRecord[];
  completedCycles?: CompletedCycleRecord[];
  checksum?: string;
};

export type BackupPreview = {
  learnedCount: number;
  totalRecords: number;
  lastLearnedDate: string | null;
  lastLearnedLabel: string | null;
  exportedAtLabel: string;
  personalTrackCount?: number;
};

export type BackupParseResult =
  | { ok: true; data: BackupData }
  | { ok: false; error: string };

function stripRecordId(record: DailyRecord): BackupRecord {
  const { id: _id, ...rest } = record;
  return rest;
}

function stripSettingsId(settings: SettingsRecord): BackupSettings {
  const { id: _id, ...rest } = settings;
  return rest;
}

function stripPersonalTrackId(record: PersonalTrackRecord): PersonalTrackRecord {
  const { id: _id, ...rest } = record;
  return {
    masechet: rest.masechet,
    daf_num: rest.daf_num,
    status: rest.status,
    amud: rest.amud === 'a' || rest.amud === 'b' ? rest.amud : null,
    learnedAt: rest.learnedAt,
    ...(typeof rest.stop_point === 'string' && rest.stop_point.trim() ? { stop_point: rest.stop_point.trim() } : {}),
  };
}

export function buildBackupData(): BackupData {
  const records = getAllRecords().map(stripRecordId);
  const settings = settingsForExport(stripSettingsId(getSettings()));
  const personalTrackRecords = getPersonalTrackRecords().map(stripPersonalTrackId);
  const normalizedSettings = validateBackupSettings(settings);
  if (!normalizedSettings) {
    throw new Error('backup_settings_invalid');
  }
  const normalizedRecords: BackupRecord[] = [];
  for (const record of records) {
    const normalized = validateBackupRecord(record);
    if (!normalized) {
      throw new Error('backup_records_invalid');
    }
    normalizedRecords.push(normalized);
  }
  const normalizedPersonalTrackRecords: PersonalTrackRecord[] = [];
  for (const record of personalTrackRecords) {
    const normalized = validatePersonalTrackRecord(record);
    if (!normalized) {
      throw new Error('backup_personal_track_invalid');
    }
    normalizedPersonalTrackRecords.push(normalized);
  }
  const normalizedPersonalDailyGoals: PersonalDailyGoalRecord[] = [];
  for (const goal of getPersonalDailyGoals()) {
    const normalized = validatePersonalDailyGoal(goal);
    if (!normalized) {
      throw new Error('backup_personal_goal_invalid');
    }
    normalizedPersonalDailyGoals.push(normalized);
  }
  const normalizedReaderPositions: ReaderPositionRecord[] = [];
  for (const pos of getAllReaderPositions()) {
    const normalized = validateReaderPosition(pos);
    if (!normalized) {
      throw new Error('backup_reader_position_invalid');
    }
    normalizedReaderPositions.push(normalized);
  }
  const normalizedCompletedCycles: CompletedCycleRecord[] = [];
  for (const cycle of getCompletedCycles()) {
    const normalized = validateCompletedCycle(cycle);
    if (!normalized) {
      throw new Error('backup_completed_cycle_invalid');
    }
    normalizedCompletedCycles.push(normalized);
  }
  const dataWithoutChecksum = {
    backupVersion: CURRENT_BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    appVersion: Constants.expoConfig?.version ?? 'unknown',
    records: normalizedRecords,
    settings: normalizedSettings,
    personalTrackRecords: normalizedPersonalTrackRecords,
    personalDailyGoals: normalizedPersonalDailyGoals,
    readerPositions: normalizedReaderPositions,
    completedCycles: normalizedCompletedCycles,
  };

  return {
    ...dataWithoutChecksum,
    checksum: computeBackupDocumentChecksum(dataWithoutChecksum),
  };
}

function isRecordStatus(value: unknown): value is DailyRecord['status'] {
  return value === 'learned' || value === 'partial' || value === 'missed';
}

function validateBackupRecord(raw: unknown): BackupRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.date !== 'string' || !ISO_DATE_REGEX.test(r.date)) return null;
  if (!isRecordStatus(r.status)) return null;
  if (typeof r.learnedAt !== 'string' || !r.learnedAt || r.learnedAt.length > 100) return null;

  const masechet = typeof r.masechet === 'string' ? r.masechet : '';
  if (masechet.length > 100) return null;

  const daf = typeof r.daf === 'string' ? r.daf : '';
  if (daf.length > 50) return null;

  const percentage =
    typeof r.percentage === 'number' && Number.isFinite(r.percentage)
      ? Math.max(0, Math.min(100, Math.round(r.percentage)))
      : r.status === 'learned'
        ? 100
        : r.status === 'partial'
          ? 50
          : 0;

  const amud =
    r.amud === 'a' || r.amud === 'b' ? r.amud : null;

  const stopPoint =
    typeof r.stop_point === 'string' && r.stop_point.trim().length <= 500
      ? r.stop_point.trim()
      : null;

  return {
    date: r.date,
    masechet,
    daf,
    status: r.status,
    percentage,
    amud,
    learnedAt: r.learnedAt,
    ...(stopPoint ? { stop_point: stopPoint } : {}),
  };
}

function validateBackupSettings(raw: unknown): BackupSettings | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;

  const num = (key: string, fallback: number) =>
    typeof s[key] === 'number' && Number.isFinite(s[key] as number) ? (s[key] as number) : fallback;
  const clampedInt = (key: string, min: number, max: number, fallback: number) => {
    const rawValue = num(key, fallback);
    return Math.max(min, Math.min(max, Math.round(rawValue)));
  };
  const nullableStr = (key: string, maxLen = MAX_SETTING_SHORT_STRING) =>
    typeof s[key] === 'string' && (s[key] as string).length <= maxLen ? (s[key] as string) : null;
  const enumStr = (key: string, allowed: Set<string>, fallback: string) =>
    typeof s[key] === 'string' && allowed.has(s[key] as string) ? (s[key] as string) : fallback;

  return {
    notification_hour: clampedInt('notification_hour', 0, 23, 7),
    notification_minute: clampedInt('notification_minute', 0, 59, 30),
    show_secular_date: num('show_secular_date', 1),
    show_confetti: num('show_confetti', 1),
    notifications_enabled: num('notifications_enabled', 1),
    notif_mode: reminderModeFromSettings(typeof s.notif_mode === 'string' ? s.notif_mode : undefined),
    day_schedules: nullableStr('day_schedules', MAX_SETTING_JSON_STRING),
    theme_mode: enumStr('theme_mode', ALLOWED_THEME_MODES, 'system'),
    last_update_check_at: nullableStr('last_update_check_at'),
    dismissed_update_version: nullableStr('dismissed_update_version'),
    update_auto_prompt_enabled: num('update_auto_prompt_enabled', 1),
    study_link_mode: enumStr('study_link_mode', ALLOWED_STUDY_LINK_MODES, 'both'),
    show_calendar_daf: num('show_calendar_daf', 0),
    dismissed_half_daf_tip: num('dismissed_half_daf_tip', 0),
    active_personal_masechet: nullableStr('active_personal_masechet'),
    pinned_personal_masechtot: nullableStr('pinned_personal_masechtot', MAX_SETTING_JSON_STRING),
    show_personal_track_banner: num('show_personal_track_banner', 1),
    study_focus_mode: normalizeStudyFocusMode(s.study_focus_mode),
    personal_pace_config: serializePersonalPaceConfig(
      parsePersonalPaceConfig(nullableStr('personal_pace_config', MAX_SETTING_JSON_STRING)),
    ),
    reader_font_size: clampReaderFontSize(num('reader_font_size', READER_FONT_SIZE_DEFAULT)),
    seen_app_version: nullableStr('seen_app_version'),
    store_migration_snooze_until: nullableStr('store_migration_snooze_until'),
    reader_view_mode: clampReaderViewMode(
      typeof s.reader_view_mode === 'string' ? s.reader_view_mode : undefined,
    ),
    show_chavruta_notes: num('show_chavruta_notes', 1),
    gemara_nikud: num('gemara_nikud', 1),
    haptics_enabled: num('haptics_enabled', 1),
    keep_screen_awake: num('keep_screen_awake', 1),
    last_backup_at: nullableStr('last_backup_at'),
    notification_sound_enabled: num('notification_sound_enabled', 1),
    notification_opens_daf: num('notification_opens_daf', 0),
    daf_day_start_mode: normalizeDafDayStartMode(
      typeof s.daf_day_start_mode === 'string' ? s.daf_day_start_mode : undefined,
    ),
    daf_day_start_hour: num('daf_day_start_hour', 20),
    daf_day_start_minute: num('daf_day_start_minute', 0),
    daf_day_start_schedules: nullableStr('daf_day_start_schedules', MAX_SETTING_JSON_STRING),
    last_store_review_prompt_at: nullableStr('last_store_review_prompt_at'),
    store_review_streak7_prompted: num('store_review_streak7_prompted', 0),
    store_review_learned5_prompted: num('store_review_learned5_prompted', 0),
    store_review_card_status:
      s.store_review_card_status === 'rated' || s.store_review_card_status === 'dismissed'
        ? (s.store_review_card_status as StoreReviewCardStatus)
        : null,
    store_review_card_snoozed_until: nullableStr('store_review_card_snoozed_until'),
    reader_theme: enumStr('reader_theme', ALLOWED_READER_THEMES, 'system'),
    reader_line_height: normalizeReaderLineHeight(s.reader_line_height),
    reader_speech_rate: normalizeReaderSpeechRate(s.reader_speech_rate),
    reader_speech_voice: nullableStr('reader_speech_voice'),
    share_aspect_ratio: normalizeShareAspectRatio(s.share_aspect_ratio),
    share_include_text: num('share_include_text', 1) === 0 ? 0 : 1,
    share_include_store_link: num('share_include_store_link', 1) === 0 ? 0 : 1,
    onboarding_completed: s.onboarding_completed === 1 ? 1 : 0,
    auto_backup_enabled: 0,
    auto_backup_interval: normalizeAutoBackupInterval(s.auto_backup_interval),
    auto_backup_file_uri: null,
    auto_backup_previous_file_uri: null,
    auto_backup_directory_uri: null,
    auto_backup_failed: 0,
    auto_backup_issue: null,
  };
}

function settingsForExport(settings: BackupSettings): BackupSettings {
  return {
    ...settings,
    auto_backup_enabled: 0,
    auto_backup_file_uri: null,
    auto_backup_previous_file_uri: null,
    auto_backup_directory_uri: null,
    auto_backup_failed: 0,
    auto_backup_issue: null,
  };
}

function validatePersonalTrackRecord(raw: unknown): PersonalTrackRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.masechet !== 'string' || !r.masechet || r.masechet.length > 100) return null;
  if (typeof r.daf_num !== 'number' || !Number.isInteger(r.daf_num) || r.daf_num < 1 || r.daf_num > 1000) return null;
  if (r.status !== 'learned' && r.status !== 'partial') return null;
  if (typeof r.learnedAt !== 'string' || !r.learnedAt || r.learnedAt.length > 100) return null;

  const stopPoint =
    typeof r.stop_point === 'string' && r.stop_point.trim().length <= 500
      ? r.stop_point.trim()
      : null;

  return {
    masechet: r.masechet,
    daf_num: r.daf_num,
    status: r.status,
    amud: r.amud === 'a' || r.amud === 'b' ? r.amud : null,
    learnedAt: r.learnedAt,
    ...(stopPoint ? { stop_point: stopPoint } : {}),
  };
}

function validatePersonalDailyGoal(raw: unknown): PersonalDailyGoalRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.date !== 'string' || !ISO_DATE_REGEX.test(r.date)) return null;
  if (typeof r.masechet !== 'string' || !r.masechet || r.masechet.length > 100) return null;
  if (r.unit !== 'daf' && r.unit !== 'amud') return null;
  if (typeof r.daf_num !== 'number' || !Number.isInteger(r.daf_num) || r.daf_num < 1 || r.daf_num > 1000) return null;
  if (r.status !== 'pending' && r.status !== 'partial' && r.status !== 'done') return null;

  return {
    date: r.date,
    masechet: r.masechet,
    unit: r.unit,
    daf_num: r.daf_num,
    amud: r.amud === 'a' || r.amud === 'b' ? r.amud : null,
    status: r.status,
    completedAt:
      typeof r.completedAt === 'string' && r.completedAt.length <= 100
        ? r.completedAt
        : null,
  };
}

function validateReaderPosition(raw: unknown): ReaderPositionRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.position_key !== 'string' || !r.position_key.trim() || r.position_key.length > 200) {
    return null;
  }
  if (
    typeof r.anchor_index !== 'number' ||
    !Number.isFinite(r.anchor_index) ||
    !Number.isInteger(r.anchor_index) ||
    r.anchor_index < 0
  ) {
    return null;
  }
  if (typeof r.updated_at !== 'number' || !Number.isFinite(r.updated_at) || r.updated_at < 0) {
    return null;
  }
  return {
    position_key: r.position_key,
    anchor_index: r.anchor_index,
    updated_at: r.updated_at,
  };
}

function validateCompletedCycle(raw: unknown): CompletedCycleRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.track !== 'dafYomi' && r.track !== 'personal') return null;
  if (typeof r.completed_at !== 'string' || !r.completed_at || r.completed_at.length > 100) {
    return null;
  }
  if (
    typeof r.total_pages !== 'number' ||
    !Number.isFinite(r.total_pages) ||
    !Number.isInteger(r.total_pages) ||
    r.total_pages <= 0
  ) {
    return null;
  }
  const cycleNumber =
    typeof r.cycle_number === 'number' &&
    Number.isFinite(r.cycle_number) &&
    Number.isInteger(r.cycle_number) &&
    r.cycle_number > 0
      ? r.cycle_number
      : null;
  const startedAt =
    typeof r.started_at === 'string' && r.started_at.length > 0 && r.started_at.length <= 100
      ? r.started_at
      : null;
  return {
    track: r.track,
    cycle_number: cycleNumber,
    started_at: startedAt,
    completed_at: r.completed_at,
    total_pages: r.total_pages,
  };
}

function migrateBackup(raw: Record<string, unknown>): BackupData | null {
  const version =
    typeof raw.backupVersion === 'number'
      ? raw.backupVersion
      : typeof raw.schemaVersion === 'number'
        ? raw.schemaVersion
        : 1;

  if (version > CURRENT_BACKUP_VERSION) {
    return null;
  }

  if (!Array.isArray(raw.records) || raw.records.length > MAX_BACKUP_RECORDS) return null;
  const records: BackupRecord[] = [];
  for (const item of raw.records) {
    const record = validateBackupRecord(item);
    if (!record) return null;
    records.push(record);
  }

  const settings = validateBackupSettings(raw.settings);
  if (!settings) return null;
  const rawSettings =
    raw.settings && typeof raw.settings === 'object'
      ? (raw.settings as Record<string, unknown>)
      : {};

  let personalTrackRecords: PersonalTrackRecord[] | undefined;
  if (Array.isArray(raw.personalTrackRecords)) {
    if (raw.personalTrackRecords.length > MAX_BACKUP_RECORDS) return null;
    personalTrackRecords = [];
    for (const item of raw.personalTrackRecords) {
      const record = validatePersonalTrackRecord(item);
      if (!record) return null;
      personalTrackRecords.push(record);
    }
  }

  let personalDailyGoals: PersonalDailyGoalRecord[] | undefined;
  if (Array.isArray(raw.personalDailyGoals)) {
    if (raw.personalDailyGoals.length > MAX_BACKUP_RECORDS) return null;
    personalDailyGoals = [];
    for (const item of raw.personalDailyGoals) {
      const goal = validatePersonalDailyGoal(item);
      if (!goal) return null;
      personalDailyGoals.push(goal);
    }
  }

  let readerPositions: ReaderPositionRecord[] | undefined;
  if (Array.isArray(raw.readerPositions)) {
    if (raw.readerPositions.length > MAX_BACKUP_READER_POSITIONS) return null;
    readerPositions = [];
    for (const item of raw.readerPositions) {
      const pos = validateReaderPosition(item);
      if (!pos) return null;
      readerPositions.push(pos);
    }
  }

  let completedCycles: CompletedCycleRecord[] | undefined;
  if (Array.isArray(raw.completedCycles)) {
    if (raw.completedCycles.length > MAX_BACKUP_COMPLETED_CYCLES) return null;
    completedCycles = [];
    for (const item of raw.completedCycles) {
      const cycle = validateCompletedCycle(item);
      if (!cycle) return null;
      completedCycles.push(cycle);
    }
  }

  settings.onboarding_completed = resolveOnboardingCompletedFromBackup(
    rawSettings.onboarding_completed,
    backupHasExistingAppUse({
      recordsCount: records.length,
      personalTrackRecordsCount: personalTrackRecords?.length ?? 0,
      personalDailyGoalsCount: personalDailyGoals?.length ?? 0,
      completedCyclesCount: completedCycles?.length ?? 0,
      seenAppVersion: settings.seen_app_version,
      studyFocusMode: settings.study_focus_mode,
      personalPaceConfig: settings.personal_pace_config,
      activePersonalMasechet: settings.active_personal_masechet,
      pinnedPersonalMasechtot: settings.pinned_personal_masechtot,
    }),
  );

  return {
    backupVersion: version,
    exportedAt:
      typeof raw.exportedAt === 'string' ? raw.exportedAt : new Date(0).toISOString(),
    appVersion: typeof raw.appVersion === 'string' ? raw.appVersion : 'unknown',
    records,
    settings,
    ...(personalTrackRecords ? { personalTrackRecords } : {}),
    ...(personalDailyGoals ? { personalDailyGoals } : {}),
    ...(readerPositions ? { readerPositions } : {}),
    ...(completedCycles ? { completedCycles } : {}),
    ...(typeof raw.checksum === 'string' ? { checksum: raw.checksum } : {}),
  };
}

function utf8ByteLength(text: string): number {
  let bytes = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 0x80) {
      bytes += 1;
    } else if (code < 0x800) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i += 1;
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

export function parseBackupJson(json: string): BackupParseResult {
  if (typeof json !== 'string') {
    return { ok: false, error: 'מבנה הגיבוי אינו תקין.' };
  }
  const normalizedJson = json.replace(/^\uFEFF/, '');
  if (utf8ByteLength(normalizedJson) > MAX_BACKUP_SIZE_BYTES) {
    return { ok: false, error: 'קובץ הגיבוי גדול מדי (מעל 5MB).' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(normalizedJson);
  } catch {
    return { ok: false, error: 'הקובץ אינו בפורמט JSON תקין.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'מבנה הגיבוי אינו תקין.' };
  }

  const rawDocument = parsed as Record<string, unknown>;
  if (rawDocument.checksum !== undefined && !verifyBackupDocumentChecksum(rawDocument)) {
    return {
      ok: false,
      error: 'קובץ הגיבוי פגום או שונה (אימות תקינות נכשל).',
    };
  }

  const data = migrateBackup(rawDocument);
  if (!data) {
    return {
      ok: false,
      error: 'לא ניתן לקרוא את קובץ הגיבוי. ייתכן שהוא פגום או מגרסה חדשה מדי.',
    };
  }

  return { ok: true, data };
}

function formatBackupDate(dateStr: string | null): string | null {
  if (!dateStr) return null;
  try {
    return format(parseISO(dateStr), 'd בMMMM yyyy', { locale: he });
  } catch {
    return dateStr;
  }
}

export function getBackupPreview(data: BackupData): BackupPreview {
  const learned = data.records.filter(r => r.status === 'learned');
  const sorted = [...learned].sort((a, b) => b.date.localeCompare(a.date));
  const lastLearnedDate = sorted[0]?.date ?? null;

  let exportedAtLabel = 'לא ידוע';
  try {
    exportedAtLabel = format(parseISO(data.exportedAt), 'd בMMMM yyyy', { locale: he });
  } catch {
    exportedAtLabel = data.exportedAt;
  }

  return {
    learnedCount: learned.length,
    totalRecords: data.records.length,
    lastLearnedDate,
    lastLearnedLabel: formatBackupDate(lastLearnedDate),
    exportedAtLabel,
    personalTrackCount: data.personalTrackRecords?.length ?? 0,
  };
}

function backupFileName(): string {
  const datePart = format(new Date(), 'yyyy-MM-dd');
  return `masa-daf-backup-${datePart}.json`;
}

function isUserCancel(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const message = 'message' in error ? String((error as { message: unknown }).message) : '';
  return (
    message.includes('cancel') ||
    message.includes('Cancel') ||
    message.includes('User did not share') ||
    message.includes('dismissed')
  );
}

export type BackupExportResult =
  | { status: 'success'; fileName: string }
  | { status: 'cancelled' }
  | { status: 'error' };

export async function saveBackupToDevice(): Promise<BackupExportResult> {
  try {
    const backup = buildBackupData();
    const json = JSON.stringify(backup, null, 2);
    const directory = await Directory.pickDirectoryAsync();
    const baseName = backupFileName();

    let savedFileName = baseName;
    let file;
    try {
      file = directory.createFile(baseName, 'application/json');
    } catch {
      savedFileName = `masa-daf-backup-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.json`;
      file = directory.createFile(savedFileName, 'application/json');
    }

    file.writeSync(json);
    return { status: 'success', fileName: savedFileName };
  } catch (error) {
    if (isUserCancel(error)) {
      return { status: 'cancelled' };
    }
    return { status: 'error' };
  }
}

export async function exportAndShareBackup(): Promise<'success' | 'cancelled' | 'error'> {
  try {
    const backup = buildBackupData();
    const json = JSON.stringify(backup, null, 2);
    const baseDir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
    if (!baseDir) {
      return 'error';
    }

    const dest = `${baseDir}${backupFileName()}`;
    await FileSystem.writeAsStringAsync(dest, json, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    if (!(await Sharing.isAvailableAsync())) {
      return 'error';
    }

    const shareUrl = toFileSharingUrl(dest);
    await Sharing.shareAsync(shareUrl, {
      mimeType: 'application/json',
      dialogTitle: 'ייצוא גיבוי מסע דף',
      UTI: 'public.json',
    });

    return 'success';
  } catch (error) {
    if (isUserCancel(error)) {
      return 'cancelled';
    }
    return 'error';
  }
}

async function readBackupFileText(file: File): Promise<string> {
  try {
    return await file.text();
  } catch {
    try {
      return file.textSync();
    } catch {
      return FileSystem.readAsStringAsync(file.uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
    }
  }
}

export async function pickAndReadBackupFile(): Promise<
  { ok: true; data: BackupData } | { ok: false; error: string } | 'cancelled'
> {
  try {
    const picked = await File.pickFileAsync({
      mimeTypes: ['application/json', 'text/plain', 'application/octet-stream'],
    });

    if (picked.canceled || !picked.result) {
      return 'cancelled';
    }

    const file = picked.result;
    if (file.size > MAX_BACKUP_SIZE_BYTES) {
      return { ok: false, error: 'קובץ הגיבוי גדול מדי (מעל 5MB).' };
    }

    const json = await readBackupFileText(file);
    const parsed = parseBackupJson(json.replace(/^\uFEFF/, ''));
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }

    return { ok: true, data: parsed.data };
  } catch {
    return { ok: false, error: 'לא הצלחנו לקרוא את הקובץ. נסה שוב.' };
  }
}
