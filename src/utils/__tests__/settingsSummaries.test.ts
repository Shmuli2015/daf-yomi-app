import { formatLastBackupAt } from '../backupReminder';
import {
  buildBackupSummary,
  buildDisplaySummary,
  buildHelpSummary,
  buildNotificationsSummary,
  buildOfflineSummary,
} from '../settingsSummaries';

describe('settingsSummaries', () => {
  it('builds notification summaries', () => {
    expect(buildNotificationsSummary(false, 'daily', 7, 30)).toBe('כבוי');
    expect(buildNotificationsSummary(true, 'daily', 7, 5)).toBe('יומי בשעה 07:05');
    expect(buildNotificationsSummary(true, 'custom', 7, 30)).toBe('לפי ימי השבוע');
  });

  it('distinguishes daf day start modes in display summary', () => {
    expect(buildDisplaySummary('dark', 'midnight', 18, 0)).toBe('כהה, החלפה בחצות');
    expect(buildDisplaySummary('light', 'custom_hour', 18, 30)).toBe(
      'בהיר, החלפה שעה קבועה (18:30)',
    );
    expect(buildDisplaySummary('system', 'weekly', 18, 0)).toBe('מערכת, החלפה לפי ימים');
  });

  it('separates backup status from offline cache size', () => {
    const iso = '2024-01-01T00:00:00.000Z';
    const lastBackupLabel = `גיבוי אחרון: ${formatLastBackupAt(iso)}`;
    expect(buildBackupSummary(null)).toBe('טרם גובה');
    expect(buildBackupSummary(iso)).toBe(lastBackupLabel);
    expect(buildBackupSummary(null, true)).toBe('גיבוי אוטומטי');
    expect(buildBackupSummary(iso, true)).toBe(`גיבוי אוטומטי • ${lastBackupLabel}`);
    expect(buildBackupSummary(null, true, true)).toBe('הגיבוי האוטומטי נכשל');
    expect(buildBackupSummary(iso, true, true)).toBe(`הגיבוי האוטומטי נכשל • ${lastBackupLabel}`);
    expect(buildBackupSummary(iso, true, true, 'missing')).toBe('קובץ הגיבוי לא נמצא');
    expect(buildBackupSummary(iso, true, false, 'missing_previous')).toBe('קובץ הגיבוי לא נמצא');
    expect(buildBackupSummary(iso, true, false, 'restored')).toBe('קובץ הגיבוי נשמר מחדש');
  });

  it('builds offline summary from status label', () => {
    expect(buildOfflineSummary(null)).toBe('הורדת ימים ומסכתות');
    expect(buildOfflineSummary('חלקי')).toBe('הורדה חלקית');
    expect(buildOfflineSummary('הורד')).toBe('7 ימים מוכנים');
    expect(buildOfflineSummary(null, '12 MB')).toBe('הורדת ימים ומסכתות • \u200E12 MB\u200E');
    expect(buildOfflineSummary('הורד', '3 MB')).toBe('7 ימים מוכנים • \u200E3 MB\u200E');
  });

  it('builds help summary with optional version', () => {
    expect(buildHelpSummary()).toBe('מדריך למשתמש ועזרה');
    expect(buildHelpSummary('1.2.3')).toBe('גרסה 1.2.3 • מדריך ועזרה');
  });
});
