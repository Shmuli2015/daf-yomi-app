jest.mock('react-native', () => ({
  Platform: { OS: 'android' },
  Share: { share: jest.fn() },
}));
jest.mock('../../utils/shareProgressImage', () => ({
  toFileSharingUrl: jest.fn(),
}));
jest.mock('expo-constants', () => ({
  expoConfig: { version: '1.1.6' },
}));
jest.mock('expo-file-system', () => ({
  Directory: { pickDirectoryAsync: jest.fn() },
  File: {
    pickFileAsync: jest.fn(),
  },
}));
jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file:///data/',
  cacheDirectory: 'file:///cache/',
  writeAsStringAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  EncodingType: { UTF8: 'utf8' },
}));
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn().mockResolvedValue(true),
  shareAsync: jest.fn(),
}));
jest.mock('../../db/database', () => ({
  getAllRecords: jest.fn().mockReturnValue([]),
  getSettings: jest.fn().mockReturnValue({}),
  getPersonalTrackRecords: jest.fn().mockReturnValue([]),
  getPersonalDailyGoals: jest.fn().mockReturnValue([]),
  getAllReaderPositions: jest.fn().mockReturnValue([]),
  getCompletedCycles: jest.fn().mockReturnValue([]),
}));

import {
  buildBackupData,
  parseBackupJson,
  MAX_BACKUP_SIZE_BYTES,
  CURRENT_BACKUP_VERSION,
  type BackupData,
} from '../backup';
import { computeBackupDocumentChecksum } from '../../utils/backupChecksum';
import {
  getAllRecords,
  getAllReaderPositions,
  getPersonalDailyGoals,
  getPersonalTrackRecords,
  getSettings,
} from '../../db/database';

describe('backup security and validation', () => {
  const validBackupBase = {
    backupVersion: CURRENT_BACKUP_VERSION,
    exportedAt: '2026-09-24T12:00:00.000Z',
    appVersion: '1.1.6',
    records: [
      {
        date: '2026-09-24',
        masechet: 'ברכות',
        daf: 'ב',
        status: 'learned' as const,
        percentage: 100,
        amud: 'a' as const,
        learnedAt: '2026-09-24T12:30:00.000Z',
      },
    ],
    settings: {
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
      show_calendar_daf: 0,
      dismissed_half_daf_tip: 0,
      active_personal_masechet: null,
      show_personal_track_banner: 1,
      reader_font_size: 18,
      seen_app_version: null,
      onboarding_completed: 1,
      store_migration_snooze_until: null,
      reader_view_mode: 'classic',
      show_chavruta_notes: 1,
      gemara_nikud: 1,
      haptics_enabled: 1,
      keep_screen_awake: 1,
      last_backup_at: null,
      notification_sound_enabled: 1,
      notification_opens_daf: 0,
      pinned_personal_masechtot: null,
      study_focus_mode: 'dafYomi',
      personal_pace_config: null,
      daf_day_start_mode: 'midnight',
      daf_day_start_hour: 20,
      daf_day_start_minute: 0,
      daf_day_start_schedules: null,
      last_store_review_prompt_at: null,
      store_review_streak7_prompted: 0,
      store_review_learned5_prompted: 0,
      store_review_card_status: null,
      store_review_card_snoozed_until: null,
      reader_theme: 'system',
      auto_backup_enabled: 0,
      auto_backup_interval: 'weekly',
      auto_backup_file_uri: null,
      auto_backup_previous_file_uri: null,
      auto_backup_directory_uri: null,
      auto_backup_failed: 0,
      auto_backup_issue: null,
    },
    personalTrackRecords: [
      {
        masechet: 'ברכות',
        daf_num: 2,
        status: 'learned' as const,
        amud: 'a' as const,
        learnedAt: '2026-09-24T12:30:00.000Z',
      },
    ],
  };

  const validBackup: BackupData = {
    ...validBackupBase,
    checksum: computeBackupDocumentChecksum(validBackupBase),
  };

  it('parses valid backup data successfully', () => {
    const json = JSON.stringify(validBackup);
    const result = parseBackupJson(json);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.records.length).toBe(1);
      expect(result.data.records[0].date).toBe('2026-09-24');
      expect(result.data.personalTrackRecords?.length).toBe(1);
    }
  });

  it('keeps calendar daf and notification-opens-daf off when an old backup omits those fields', () => {
    const settingsWithoutFlags = { ...validBackup.settings };
    delete (settingsWithoutFlags as { show_calendar_daf?: number }).show_calendar_daf;
    delete (settingsWithoutFlags as { notification_opens_daf?: number }).notification_opens_daf;
    const oldBackup = {
      ...validBackup,
      settings: settingsWithoutFlags,
    };
    const json = JSON.stringify({
      ...oldBackup,
      checksum: computeBackupDocumentChecksum(oldBackup),
    });
    const result = parseBackupJson(json);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.settings.show_calendar_daf).toBe(0);
      expect(result.data.settings.notification_opens_daf).toBe(0);
    }
  });

  it('marks onboarding complete when an old backup has study history and no flag', () => {
    const settingsWithoutFlag = { ...validBackup.settings };
    delete (settingsWithoutFlag as { onboarding_completed?: number }).onboarding_completed;
    const oldBackup = {
      ...validBackup,
      settings: settingsWithoutFlag,
    };
    const json = JSON.stringify({
      ...oldBackup,
      checksum: computeBackupDocumentChecksum(oldBackup),
    });
    const result = parseBackupJson(json);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.settings.onboarding_completed).toBe(1);
    }
  });

  it('preserves stop_point in personalTrackRecords during backup parse', () => {
    const backupWithStopPointBase = {
      ...validBackupBase,
      personalTrackRecords: [
        {
          masechet: 'Berakhot',
          daf_num: 2,
          status: 'partial' as const,
          amud: 'a' as const,
          stop_point: 'עד תחילת הפרק',
          learnedAt: '2026-09-24T12:30:00.000Z',
        },
      ],
    };
    const backupWithStopPoint = {
      ...backupWithStopPointBase,
      checksum: computeBackupDocumentChecksum(backupWithStopPointBase),
    };
    const json = JSON.stringify(backupWithStopPoint);
    const result = parseBackupJson(json);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.personalTrackRecords?.[0].stop_point).toBe('עד תחילת הפרק');
    }
  });

  it('drops device auto backup paths from parsed settings', () => {
    const settingsWithDevicePaths = {
      ...validBackup.settings,
      auto_backup_enabled: 1,
      auto_backup_interval: 'daily' as const,
      auto_backup_file_uri: 'content://device/current',
      auto_backup_previous_file_uri: 'content://device/previous',
      auto_backup_directory_uri: 'content://device/tree',
      auto_backup_failed: 1,
      auto_backup_issue: 'missing',
    };
    const document = {
      ...validBackup,
      settings: settingsWithDevicePaths,
    };
    const json = JSON.stringify({
      ...document,
      checksum: computeBackupDocumentChecksum(document),
    });
    const result = parseBackupJson(json);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.settings.auto_backup_enabled).toBe(0);
      expect(result.data.settings.auto_backup_interval).toBe('daily');
      expect(result.data.settings.auto_backup_file_uri).toBeNull();
      expect(result.data.settings.auto_backup_previous_file_uri).toBeNull();
      expect(result.data.settings.auto_backup_directory_uri).toBeNull();
      expect(result.data.settings.auto_backup_failed).toBe(0);
      expect(result.data.settings.auto_backup_issue).toBeNull();
    }
  });

  it('rejects oversized JSON input above MAX_BACKUP_SIZE_BYTES', () => {
    const bigString = 'a'.repeat(MAX_BACKUP_SIZE_BYTES + 1);
    const result = parseBackupJson(bigString);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('גדול מדי');
    }
  });

  it('rejects invalid JSON syntax', () => {
    const result = parseBackupJson('{ not valid json');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('פורמט JSON');
    }
  });

  it('rejects records with invalid date format', () => {
    const invalidData = {
      ...validBackup,
      records: [
        {
          ...validBackup.records[0],
          date: '<script>alert(1)</script>',
        },
      ],
    };
    const result = parseBackupJson(JSON.stringify(invalidData));
    expect(result.ok).toBe(false);
  });

  it('rejects records with overly long strings', () => {
    const invalidData = {
      ...validBackup,
      records: [
        {
          ...validBackup.records[0],
          masechet: 'x'.repeat(150),
        },
      ],
    };
    const result = parseBackupJson(JSON.stringify(invalidData));
    expect(result.ok).toBe(false);
  });

  it('rejects personal track records with non-integer or out-of-range daf numbers', () => {
    const invalidData = {
      ...validBackup,
      personalTrackRecords: [
        {
          masechet: 'ברכות',
          daf_num: 99999,
          status: 'learned' as const,
          learnedAt: '2026-09-24T12:30:00.000Z',
        },
      ],
    };
    const result = parseBackupJson(JSON.stringify(invalidData));
    expect(result.ok).toBe(false);
  });

  it('rejects records with invalid status', () => {
    const invalidData = {
      ...validBackup,
      records: [
        {
          ...validBackup.records[0],
          status: 'hacked_status',
        },
      ],
    };
    const result = parseBackupJson(JSON.stringify(invalidData));
    expect(result.ok).toBe(false);
  });

  it('rejects higher future backup versions', () => {
    const futureData = {
      ...validBackup,
      backupVersion: 999,
    };
    const result = parseBackupJson(JSON.stringify(futureData));
    expect(result.ok).toBe(false);
  });

  it('accepts backup with valid checksum', () => {
    const result = parseBackupJson(JSON.stringify(validBackup));
    expect(result.ok).toBe(true);
  });

  it('accepts v2 backup without checksum', () => {
    const result = parseBackupJson(JSON.stringify(validBackupBase));
    expect(result.ok).toBe(true);
  });

  it('rejects backup when checksum does not match', () => {
    const dataWithBadChecksum = {
      ...validBackup,
      checksum: 'badchecksum12345',
    };
    const result = parseBackupJson(JSON.stringify(dataWithBadChecksum));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('אימות תקינות');
    }
  });

  it('sanitizes invalid enum settings to safe defaults', () => {
    const tamperedBase = {
      ...validBackupBase,
      settings: {
        ...validBackupBase.settings,
        theme_mode: 'evil_mode',
        reader_theme: 'javascript:alert(1)',
        notif_mode: 'invalid_mode',
        study_link_mode: 'invalid_link',
        reader_view_mode: 'invalid_view',
        daf_day_start_mode: 'invalid_start',
      },
    };
    const signed = {
      ...tamperedBase,
      checksum: computeBackupDocumentChecksum(tamperedBase),
    };
    const result = parseBackupJson(JSON.stringify(signed));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.settings.theme_mode).toBe('system');
      expect(result.data.settings.reader_theme).toBe('system');
      expect(result.data.settings.notif_mode).toBe('daily');
      expect(result.data.settings.study_link_mode).toBe('both');
      expect(result.data.settings.reader_view_mode).toBe('classic');
      expect(result.data.settings.daf_day_start_mode).toBe('midnight');
    }
  });

  it('round-trips buildBackupData through parseBackupJson with personal track ids stripped', () => {
    (getAllRecords as jest.Mock).mockReturnValue([
      {
        id: 9,
        date: '2026-09-24',
        masechet: 'ברכות',
        daf: 'ב',
        status: 'learned',
        percentage: 100,
        amud: 'a',
        learnedAt: '2026-09-24T12:30:00.000Z',
      },
    ]);
    (getSettings as jest.Mock).mockReturnValue({
      id: 1,
      ...validBackup.settings,
      auto_backup_enabled: 1,
      auto_backup_directory_uri: 'content://device/tree',
    });
    (getPersonalTrackRecords as jest.Mock).mockReturnValue([
      {
        id: 42,
        masechet: 'ברכות',
        daf_num: 2,
        status: 'learned',
        amud: 'a',
        learnedAt: '2026-09-24T12:30:00.000Z',
      },
    ]);

    const exported = buildBackupData();
    expect(exported.personalTrackRecords?.[0]).not.toHaveProperty('id');
    const result = parseBackupJson(JSON.stringify(exported, null, 2));
    expect(result.ok).toBe(true);
  });

  it('round-trips personal daily goals and tolerates backups without them', () => {
    (getPersonalDailyGoals as jest.Mock).mockReturnValue([
      {
        date: '2026-09-24',
        masechet: 'Berakhot',
        unit: 'amud',
        daf_num: 3,
        amud: 'b',
        status: 'done',
        completedAt: '2026-09-24T12:30:00.000Z',
      },
    ]);
    (getSettings as jest.Mock).mockReturnValue({ id: 1, ...validBackup.settings });

    const exported = buildBackupData();
    expect(exported.personalDailyGoals).toHaveLength(1);

    const parsed = parseBackupJson(JSON.stringify(exported));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.personalDailyGoals).toEqual(exported.personalDailyGoals);
    }

    const withoutGoals = parseBackupJson(JSON.stringify({ ...validBackup }));
    expect(withoutGoals.ok).toBe(true);
    if (withoutGoals.ok) {
      expect(withoutGoals.data.personalDailyGoals).toBeUndefined();
    }
  });

  it('rejects malformed personal daily goals', () => {
    const result = parseBackupJson(
      JSON.stringify({
        ...validBackup,
        personalDailyGoals: [{ date: 'bad', masechet: 'Berakhot', unit: 'daf', daf_num: 2, status: 'done' }],
      }),
    );
    expect(result.ok).toBe(false);
  });

  it('clamps out-of-range notification times and strips oversized completedAt', () => {
    const craftedBase = {
      ...validBackupBase,
      settings: {
        ...validBackupBase.settings,
        notification_hour: 99,
        notification_minute: -15,
      },
      personalDailyGoals: [
        {
          date: '2026-09-24',
          masechet: 'Berakhot',
          unit: 'daf',
          daf_num: 2,
          amud: null,
          status: 'done',
          completedAt: 'x'.repeat(150),
        },
      ],
    };
    const signed = {
      ...craftedBase,
      checksum: computeBackupDocumentChecksum(craftedBase),
    };
    const result = parseBackupJson(JSON.stringify(signed));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.settings.notification_hour).toBe(23);
      expect(result.data.settings.notification_minute).toBe(0);
      expect(result.data.personalDailyGoals?.[0]?.completedAt).toBeNull();
    }
  });

  it('preserves daily record stop_point through buildBackupData and parseBackupJson', () => {
    (getAllRecords as jest.Mock).mockReturnValue([
      {
        id: 1,
        date: '2026-09-24',
        masechet: 'ברכות',
        daf: 'ב',
        status: 'partial',
        percentage: 50,
        amud: 'a',
        learnedAt: '2026-09-24T12:30:00.000Z',
        stop_point: 'אמצע עמוד א',
      },
    ]);
    (getSettings as jest.Mock).mockReturnValue({ id: 1, ...validBackupBase.settings });
    (getPersonalTrackRecords as jest.Mock).mockReturnValue([]);
    (getPersonalDailyGoals as jest.Mock).mockReturnValue([]);

    const built = buildBackupData();
    expect(built.records[0]?.stop_point).toBe('אמצע עמוד א');

    const parsed = parseBackupJson(JSON.stringify(built));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.records[0]?.stop_point).toBe('אמצע עמוד א');
    }
  });

  it('preserves readerPositions through buildBackupData and parseBackupJson', () => {
    (getAllRecords as jest.Mock).mockReturnValue([]);
    (getSettings as jest.Mock).mockReturnValue({ id: 1, ...validBackupBase.settings });
    (getPersonalTrackRecords as jest.Mock).mockReturnValue([]);
    (getPersonalDailyGoals as jest.Mock).mockReturnValue([]);
    (getAllReaderPositions as jest.Mock).mockReturnValue([
      { position_key: 'Berakhot:2:a:gemara', anchor_index: 5, updated_at: 1700000000000 },
    ]);

    const built = buildBackupData();
    expect(built.backupVersion).toBe(3);
    expect(built.readerPositions).toEqual([
      { position_key: 'Berakhot:2:a:gemara', anchor_index: 5, updated_at: 1700000000000 },
    ]);

    const parsed = parseBackupJson(JSON.stringify(built));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.readerPositions).toEqual([
        { position_key: 'Berakhot:2:a:gemara', anchor_index: 5, updated_at: 1700000000000 },
      ]);
    }
  });

  it('accepts v2 backups without readerPositions', () => {
    const v2Base = {
      ...validBackupBase,
      backupVersion: 2,
    };
    const signed = {
      ...v2Base,
      checksum: computeBackupDocumentChecksum(v2Base),
    };
    const parsed = parseBackupJson(JSON.stringify(signed));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.backupVersion).toBe(2);
      expect(parsed.data.readerPositions).toBeUndefined();
    }
  });
});
