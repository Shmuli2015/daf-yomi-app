import {
  clampDafDayStartTime,
  normalizeDafDayStartMode,
  parseDafDayStartSchedules,
} from '../utils/dafDayBoundary';
import { schedulesForReminderSettings } from '../utils/reminderScheduleParse';
import {
  addPinnedPersonalMasechet,
  parsePinnedPersonalMasechtot,
  serializePinnedPersonalMasechtot,
} from '../utils/pinnedPersonalMasechtot';
import { parsePersonalPaceConfig, serializePersonalPaceConfig } from '../utils/personalPaceConfig';
import { normalizeStudyFocusMode } from '../utils/studyFocusMode';
import { clampReaderFontSize } from '../utils/readerFontSize';
import { normalizeReaderLineHeight } from '../utils/readerLineHeight';
import { normalizeReaderSpeechRate } from '../utils/readerSpeechRate';
import { clampReaderViewMode } from '../utils/readerViewMode';
import { normalizeShareAspectRatio } from '../utils/shareAspectRatio';
import { db } from './connection';
import { getAllRecords } from './dailyRecords';
import {
  ensureSharePreferencesColumns,
  migrateDailyDafColumns,
  migratePersonalTrackColumns,
} from './migrations';
import { getPersonalTrackRecords } from './personalTrack';
import { applyMergePersonalTrackRecords } from './personalTrackMerge';
import { applyMergePersonalDailyGoals, applyReplacePersonalDailyGoals } from './personalDailyGoal';
import { mergeReaderPositions, replaceReaderPositions } from './readerPosition';
import { applyMergeCompletedCycles, applyReplaceCompletedCycles } from './completedCycles';
import { markOnboardingCompletedIfStudyHistoryExists } from './onboardingBackfill';
import type { DailyRecordInput, FullBackupInput, SettingsInput } from './types';

function insertDailyRecord(record: DailyRecordInput) {
  db.runSync(
    'INSERT OR REPLACE INTO daily_daf (date, masechet, daf, status, percentage, amud, learnedAt, stop_point) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      record.date,
      record.masechet,
      record.daf,
      record.status,
      record.percentage ?? 0,
      record.amud ?? null,
      record.learnedAt,
      record.stop_point ?? null,
    ]
  );
}

function updateDailyRecordFromBackup(record: DailyRecordInput) {
  db.runSync(
    'UPDATE daily_daf SET masechet = ?, daf = ?, status = ?, percentage = ?, amud = ?, learnedAt = ?, stop_point = ? WHERE date = ?',
    [
      record.masechet,
      record.daf,
      record.status,
      record.percentage ?? 0,
      record.amud ?? null,
      record.learnedAt,
      record.stop_point ?? null,
      record.date,
    ]
  );
}

export function replaceAllRecords(records: DailyRecordInput[]) {
  migrateDailyDafColumns();
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM daily_daf');
    for (const record of records) {
      insertDailyRecord(record);
    }
  });
}

function applyMergeDailyRecords(records: DailyRecordInput[]) {
  const existingByDate = new Map(getAllRecords().map((record) => [record.date, record]));
  for (const incoming of records) {
    const existing = existingByDate.get(incoming.date);
    if (!existing) {
      insertDailyRecord(incoming);
      existingByDate.set(incoming.date, {
        id: -1,
        date: incoming.date,
        masechet: incoming.masechet,
        daf: incoming.daf,
        status: incoming.status,
        percentage: incoming.percentage ?? 0,
        amud: incoming.amud ?? null,
        learnedAt: incoming.learnedAt,
        stop_point: incoming.stop_point ?? null,
      });
      continue;
    }

    const existingTime = Date.parse(existing.learnedAt);
    const incomingTime = Date.parse(incoming.learnedAt);
    const incomingWins =
      Number.isFinite(incomingTime) &&
      (!Number.isFinite(existingTime) || incomingTime >= existingTime);
    const winner: DailyRecordInput = incomingWins
      ? {
          ...incoming,
          stop_point:
            incoming.status === 'partial'
              ? (incoming.stop_point ?? existing.stop_point ?? null)
              : null,
        }
      : {
          date: existing.date,
          masechet: existing.masechet,
          daf: existing.daf,
          status: existing.status,
          percentage: existing.percentage,
          amud: existing.amud,
          learnedAt: existing.learnedAt,
          stop_point: existing.stop_point ?? null,
        };

    updateDailyRecordFromBackup(winner);
    existingByDate.set(incoming.date, {
      ...existing,
      masechet: winner.masechet,
      daf: winner.daf,
      status: winner.status,
      percentage: winner.percentage ?? 0,
      amud: winner.amud ?? null,
      learnedAt: winner.learnedAt,
      stop_point: winner.stop_point ?? null,
    });
  }
}

export function importRecords(records: DailyRecordInput[]) {
  migrateDailyDafColumns();
  db.withTransactionSync(() => {
    applyMergeDailyRecords(records);
  });
}

export function importFullBackupTransaction(data: FullBackupInput, mode: 'replace' | 'merge') {
  migrateDailyDafColumns();
  migratePersonalTrackColumns();
  ensureSharePreferencesColumns();
  db.withTransactionSync(() => {
    if (mode === 'replace') {
      db.runSync('DELETE FROM daily_daf');
      for (const record of data.records) {
        insertDailyRecord(record);
      }
      importSettingsFromBackup(data.settings);
      db.runSync('DELETE FROM personal_track_daf');
      const now = new Date().toISOString();
      for (const r of data.personalTrackRecords ?? []) {
        db.runSync(
          'INSERT OR REPLACE INTO personal_track_daf (masechet, daf_num, status, amud, learnedAt, stop_point) VALUES (?, ?, ?, ?, ?, ?)',
          [r.masechet, r.daf_num, r.status, r.amud ?? null, r.learnedAt || now, r.stop_point ?? null]
        );
      }
      applyReplacePersonalDailyGoals(data.personalDailyGoals ?? []);
      replaceReaderPositions(data.readerPositions ?? []);
      applyReplaceCompletedCycles(data.completedCycles ?? []);
    } else {
      if (data.personalDailyGoals) {
        applyMergePersonalDailyGoals(data.personalDailyGoals);
      }
      applyMergeDailyRecords(data.records);

      if (data.personalTrackRecords) {
        applyMergePersonalTrackRecords(data.personalTrackRecords, getPersonalTrackRecords());
      }
      if (data.readerPositions) {
        mergeReaderPositions(data.readerPositions);
      }
      if (data.completedCycles) {
        applyMergeCompletedCycles(data.completedCycles);
      }

      if (
        data.settings.active_personal_masechet !== undefined ||
        data.settings.pinned_personal_masechtot !== undefined
      ) {
        const current = db.getFirstSync(
          'SELECT pinned_personal_masechtot, active_personal_masechet FROM settings WHERE id = 1',
        ) as { pinned_personal_masechtot: string | null; active_personal_masechet: string | null } | null;
        const currentPinned = parsePinnedPersonalMasechtot(
          current?.pinned_personal_masechtot,
          current?.active_personal_masechet,
        );
        const incomingPinned = parsePinnedPersonalMasechtot(
          data.settings.pinned_personal_masechtot,
          data.settings.active_personal_masechet,
        );
        const merged = incomingPinned.reduce(addPinnedPersonalMasechet, currentPinned);
        db.runSync(
          'UPDATE settings SET pinned_personal_masechtot = ?, active_personal_masechet = ? WHERE id = 1',
          [serializePinnedPersonalMasechtot(merged), merged[0] ?? null],
        );
      }
      if (data.settings.show_personal_track_banner !== undefined) {
        db.runSync('UPDATE settings SET show_personal_track_banner = ? WHERE id = 1', [
          (data.settings.show_personal_track_banner ?? 1) !== 0 ? 1 : 0,
        ]);
      }
      markOnboardingCompletedIfStudyHistoryExists();
    }
  });
}

export function importSettingsFromBackup(settings: SettingsInput) {
  const importedPinned = parsePinnedPersonalMasechtot(
    settings.pinned_personal_masechtot,
    settings.active_personal_masechet,
  );
  const clampedStart = clampDafDayStartTime(
    settings.daf_day_start_hour,
    settings.daf_day_start_minute,
  );
  db.runSync(
    `UPDATE settings SET
      notification_hour = ?,
      notification_minute = ?,
      show_secular_date = ?,
      show_confetti = ?,
      notifications_enabled = ?,
      notif_mode = ?,
      day_schedules = ?,
      theme_mode = ?,
      last_update_check_at = ?,
      dismissed_update_version = ?,
      update_auto_prompt_enabled = ?,
      study_link_mode = ?,
      show_calendar_daf = ?,
      dismissed_half_daf_tip = ?,
      active_personal_masechet = ?,
      pinned_personal_masechtot = ?,
      show_personal_track_banner = ?,
      reader_font_size = ?,
      seen_app_version = ?,
      reader_view_mode = ?,
      show_chavruta_notes = ?,
      gemara_nikud = ?,
      haptics_enabled = ?,
      keep_screen_awake = ?,
      notification_sound_enabled = ?,
      notification_opens_daf = ?,
      daf_day_start_mode = ?,
      daf_day_start_hour = ?,
      daf_day_start_minute = ?,
      daf_day_start_schedules = ?,
      last_store_review_prompt_at = ?,
      store_review_streak7_prompted = ?,
      store_review_learned5_prompted = ?,
      store_review_card_status = ?,
      store_review_card_snoozed_until = ?,
      reader_theme = ?,
      reader_line_height = ?,
      reader_speech_rate = ?,
      reader_speech_voice = ?,
      share_aspect_ratio = ?,
      share_include_text = ?,
      share_include_store_link = ?,
      store_migration_snooze_until = ?,
      study_focus_mode = ?,
      personal_pace_config = ?,
      onboarding_completed = ?
    WHERE id = 1`,
    [
      settings.notification_hour,
      settings.notification_minute,
      settings.show_secular_date,
      settings.show_confetti,
      settings.notifications_enabled,
      settings.notif_mode,
      JSON.stringify(schedulesForReminderSettings(settings.day_schedules, settings.notif_mode)),
      settings.theme_mode,
      settings.last_update_check_at,
      settings.dismissed_update_version,
      settings.update_auto_prompt_enabled,
      settings.study_link_mode,
      settings.show_calendar_daf,
      settings.dismissed_half_daf_tip,
      importedPinned[0] ?? null,
      serializePinnedPersonalMasechtot(importedPinned),
      settings.show_personal_track_banner,
      clampReaderFontSize(settings.reader_font_size),
      settings.seen_app_version,
      clampReaderViewMode(settings.reader_view_mode),
      settings.show_chavruta_notes === 0 ? 0 : 1,
      settings.gemara_nikud === 0 ? 0 : 1,
      settings.haptics_enabled === 0 ? 0 : 1,
      settings.keep_screen_awake === 0 ? 0 : 1,
      settings.notification_sound_enabled === 0 ? 0 : 1,
      settings.notification_opens_daf === 1 ? 1 : 0,
      normalizeDafDayStartMode(settings.daf_day_start_mode),
      clampedStart.hour,
      clampedStart.minute,
      JSON.stringify(
        parseDafDayStartSchedules(
          settings.daf_day_start_schedules,
          clampedStart.hour,
          clampedStart.minute,
        ),
      ),
      settings.last_store_review_prompt_at ?? null,
      settings.store_review_streak7_prompted === 1 ? 1 : 0,
      settings.store_review_learned5_prompted === 1 ? 1 : 0,
      settings.store_review_card_status === 'rated' || settings.store_review_card_status === 'dismissed'
        ? settings.store_review_card_status
        : null,
      settings.store_review_card_snoozed_until ?? null,
      settings.reader_theme || 'system',
      normalizeReaderLineHeight(settings.reader_line_height),
      normalizeReaderSpeechRate(settings.reader_speech_rate),
      settings.reader_speech_voice ?? null,
      normalizeShareAspectRatio(settings.share_aspect_ratio),
      settings.share_include_text === 0 ? 0 : 1,
      settings.share_include_store_link === 0 ? 0 : 1,
      settings.store_migration_snooze_until ?? null,
      normalizeStudyFocusMode(settings.study_focus_mode),
      serializePersonalPaceConfig(parsePersonalPaceConfig(settings.personal_pace_config)),
      settings.onboarding_completed === 1 ? 1 : 0,
    ]
  );
}
