const mockDismissReminderFromTray = jest.fn(async () => undefined);
const mockCancelExistingSnoozeReminders = jest.fn(async () => undefined);
const mockGetDailyRecord = jest.fn();
const mockGetPersonalDailyGoals = jest.fn((): { date: string; status: string }[] => []);
const mockGetSettings = jest.fn((): Record<string, unknown> => ({ daf_day_start_mode: 'midnight' }));
const mockGetAllScheduledNotificationsAsync = jest.fn(async (): Promise<{ identifier: string }[]> => []);

jest.mock('../dismissReminderFromTray', () => ({
  dismissReminderFromTray: mockDismissReminderFromTray,
}));
jest.mock('../scheduleSnoozeReminder', () => ({
  cancelExistingSnoozeReminders: mockCancelExistingSnoozeReminders,
}));
jest.mock('../../db/database', () => ({
  getDailyRecord: mockGetDailyRecord,
  getPersonalDailyGoals: mockGetPersonalDailyGoals,
  getSettings: () => mockGetSettings(),
}));
jest.mock('../dafYomi', () => ({
  getDateStr: () => '2026-09-22',
}));
jest.mock('expo-notifications', () => ({
  getAllScheduledNotificationsAsync: mockGetAllScheduledNotificationsAsync,
}));

import { dismissStuckStudyReminders } from '../dismissStuckStudyReminders';

describe('dismissStuckStudyReminders', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSettings.mockReturnValue({ daf_day_start_mode: 'midnight' });
    mockGetPersonalDailyGoals.mockReturnValue([]);
  });

  it('dismisses when today is learned', async () => {
    mockGetDailyRecord.mockReturnValue({ status: 'learned' });

    await dismissStuckStudyReminders();

    expect(mockCancelExistingSnoozeReminders).toHaveBeenCalled();
    expect(mockDismissReminderFromTray).toHaveBeenCalled();
    expect(mockGetAllScheduledNotificationsAsync).not.toHaveBeenCalled();
  });

  it('dismisses when a snooze reminder is pending with timestamped id', async () => {
    mockGetDailyRecord.mockReturnValue({ status: null });
    mockGetAllScheduledNotificationsAsync.mockResolvedValue([{ identifier: 'later-reminder-1727500000000' }]);

    await dismissStuckStudyReminders();

    expect(mockDismissReminderFromTray).toHaveBeenCalled();
  });

  it('does nothing when not learned and no snooze pending', async () => {
    mockGetDailyRecord.mockReturnValue({ status: null });
    mockGetAllScheduledNotificationsAsync.mockResolvedValue([]);

    await dismissStuckStudyReminders();

    expect(mockDismissReminderFromTray).not.toHaveBeenCalled();
  });

  it('ignores Daf Yomi completion in personal-only mode when personal goal is not done', async () => {
    mockGetSettings.mockReturnValue({
      daf_day_start_mode: 'midnight',
      study_focus_mode: 'personalOnly',
    });
    mockGetDailyRecord.mockReturnValue({ status: 'learned' });
    mockGetPersonalDailyGoals.mockReturnValue([{ date: '2026-09-22', status: 'pending' }]);
    mockGetAllScheduledNotificationsAsync.mockResolvedValue([]);

    await dismissStuckStudyReminders();

    expect(mockDismissReminderFromTray).not.toHaveBeenCalled();
  });

  it('dismisses in personal-only mode when today personal goal is done', async () => {
    mockGetSettings.mockReturnValue({
      daf_day_start_mode: 'midnight',
      study_focus_mode: 'personalOnly',
    });
    mockGetDailyRecord.mockReturnValue({ status: null });
    mockGetPersonalDailyGoals.mockReturnValue([{ date: '2026-09-22', status: 'done' }]);

    await dismissStuckStudyReminders();

    expect(mockDismissReminderFromTray).toHaveBeenCalled();
  });
});
