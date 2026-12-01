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
import { clampReaderViewMode } from '../utils/readerViewMode';
import { db } from './connection';
import { getAllRecords } from './dailyRecords';
import { migrateDailyDafColumns, migratePersonalTrackColumns } from './migrations';
import { getPersonalTrackRecords } from './personalTrack';
import { applyMergePersonalDailyGoals, applyReplacePersonalDailyGoals } from './personalDailyGoal';
import type { DailyRecordInput, FullBackupInput, SettingsInput } from './types';

function insertDailyRecord(record: DailyRecordInput) {
  db.runSync(
    'INSERT INTO daily_daf (date, masechet, daf, status, percentage, amud, learnedAt, stop_point) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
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

export function importRecords(records: DailyRecordInput[]) {
  migrateDailyDafColumns();
  db.withTransactionSync(() => {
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
      const winner =
        Number.isFinite(incomingTime) &&
        (!Number.isFinite(existingTime) || incomingTime >= existingTime)
          ? incoming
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
  });
}

export function importFullBackupTransaction(data: FullBackupInput, mode: 'replace' | 'merge') {
  migrateDailyDafColumns();
  migratePersonalTrackColumns();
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
          'INSERT INTO personal_track_daf (masechet, daf_num, status, amud, learnedAt, stop_point) VALUES (?, ?, ?, ?, ?, ?)',
          [r.masechet, r.daf_num, r.status, r.amud ?? null, r.learnedAt || now, r.stop_point ?? null]
        );
      }
      applyReplacePersonalDailyGoals(data.personalDailyGoals ?? []);
    } else {
      if (data.personalDailyGoals) {
        applyMergePersonalDailyGoals(data.personalDailyGoals);
      }
      const existingByDate = new Map(getAllRecords().map((record) => [record.date, record]));
      for (const incoming of data.records) {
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
          });
          continue;
        }

        const existingTime = Date.parse(existing.learnedAt);
        const incomingTime = Date.parse(incoming.learnedAt);
        const winner =
          Number.isFinite(incomingTime) &&
          (!Number.isFinite(existingTime) || incomingTime >= existingTime)
            ? incoming
            : {
                date: existing.date,
                masechet: existing.masechet,
                daf: existing.daf,
                status: existing.status,
                percentage: existing.percentage,
                amud: existing.amud,
                learnedAt: existing.learnedAt,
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
        });
      }

      if (data.personalTrackRecords) {
        const now = new Date().toISOString();
        const existingPersonal = new Map(
          getPersonalTrackRecords().map((record) => [`${record.masechet}_${record.daf_num}`, record]),
        );
        for (const r of data.personalTrackRecords) {
          const key = `${r.masechet}_${r.daf_num}`;
          const existing = existingPersonal.get(key);
          if (!existing) {
            db.runSync(
              'INSERT INTO personal_track_daf (masechet, daf_num, status, amud, learnedAt, stop_point) VALUES (?, ?, ?, ?, ?, ?)',
              [r.masechet, r.daf_num, r.status, r.amud ?? null, r.learnedAt || now, r.stop_point ?? null]
            );
            existingPersonal.set(key, {
              id: -1,
              masechet: r.masechet,
              daf_num: r.daf_num,
              status: r.status,
              amud: r.amud ?? null,
              learnedAt: r.learnedAt || now,
              stop_point: r.stop_point ?? null,
            });
          } else {
            const existingTime = Date.parse(existing.learnedAt);
            const incomingTime = Date.parse(r.learnedAt);
            const incomingWins =
              Number.isFinite(incomingTime) &&
              (!Number.isFinite(existingTime) || incomingTime >= existingTime);
            if (incomingWins) {
              const mergedStopPoint = r.stop_point ?? existing.stop_point ?? null;
              db.runSync(
                'UPDATE personal_track_daf SET status = ?, amud = ?, learnedAt = ?, stop_point = ? WHERE masechet = ? AND daf_num = ?',
                [r.status, r.amud ?? null, r.learnedAt || now, mergedStopPoint, r.masechet, r.daf_num]
              );
              existingPersonal.set(key, {
                ...existing,
                status: r.status,
                amud: r.amud ?? null,
                learnedAt: r.learnedAt || now,
                stop_point: mergedStopPoint,
              });
            }
          }
        }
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
      reader_theme = ?,
      store_migration_snooze_until = ?,
      study_focus_mode = ?,
      personal_pace_config = ?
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
      settings.reader_theme || 'system',
      settings.store_migration_snooze_until ?? null,
      normalizeStudyFocusMode(settings.study_focus_mode),
      serializePersonalPaceConfig(parsePersonalPaceConfig(settings.personal_pace_config)),
    ]
  );
}
