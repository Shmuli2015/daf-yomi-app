jest.mock('expo-notifications', () => ({
  DEFAULT_ACTION_IDENTIFIER: 'expo.modules.notifications.actions.DEFAULT',
}));

const mockDismissReminderFromTray = jest.fn(async () => undefined);
const mockScheduleSnoozeReminder = jest.fn(async () => undefined);
const mockCancelExistingSnoozeReminders = jest.fn(async () => undefined);
const mockRequestHomeTabFocus = jest.fn();
const mockGetSettings = jest.fn(() => ({ notification_sound_enabled: 1, notification_opens_daf: 0 }));
const mockQueuePendingDafOpen = jest.fn();
const mockLoadInitialData = jest.fn();
const mockMarkTodayAsLearned = jest.fn();
const mockSetDafStudyStatus = jest.fn();

const mockCaptureException = jest.fn();
jest.mock('../../services/sentry', () => ({
  captureException: mockCaptureException,
}));

jest.mock('../dismissReminderFromTray', () => ({
  dismissReminderFromTray: mockDismissReminderFromTray,
}));
jest.mock('../scheduleSnoozeReminder', () => ({
  scheduleSnoozeReminder: mockScheduleSnoozeReminder,
  cancelExistingSnoozeReminders: mockCancelExistingSnoozeReminders,
}));
jest.mock('../homeTabFocus', () => ({
  requestHomeTabFocus: mockRequestHomeTabFocus,
}));
jest.mock('../pendingDafOpen', () => ({
  queuePendingDafOpen: mockQueuePendingDafOpen,
}));
jest.mock('../../db/database', () => ({
  getSettings: mockGetSettings,
}));
jest.mock('../../store/useAppStore', () => ({
  useAppStore: {
    getState: () => ({
      loadInitialData: mockLoadInitialData,
      markTodayAsLearned: mockMarkTodayAsLearned,
      setDafStudyStatus: mockSetDafStudyStatus,
    }),
  },
}));

import { handleStudyReminderResponse } from '../handleStudyReminderResponse';

describe('handleStudyReminderResponse', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('marks exact target date and tractate for finish-daf when payload carries target data', async () => {
    const target = {
      masechetEn: 'Berachot',
      masechetHe: 'ברכות',
      dafNum: 2,
      amud: 'a' as const,
      dateStr: '2026-10-18',
    };

    await handleStudyReminderResponse({
      actionIdentifier: 'finish-daf',
      notificationId: 'notif-yesterday',
      response: { notification: { request: { content: { data: target } } } },
    });

    expect(mockDismissReminderFromTray).toHaveBeenCalledWith('notif-yesterday');
    expect(mockSetDafStudyStatus).toHaveBeenCalledWith('2026-10-18', 'בכורות', 'דף ל׳', 'learned');
    expect(mockMarkTodayAsLearned).not.toHaveBeenCalled();
  });

  it('dismisses and marks today learned for finish-daf when no target is present', async () => {
    await handleStudyReminderResponse({
      actionIdentifier: 'finish-daf',
      notificationId: 'notif-1',
    });

    expect(mockDismissReminderFromTray).toHaveBeenCalledWith('notif-1');
    expect(mockCancelExistingSnoozeReminders).toHaveBeenCalled();
    expect(mockLoadInitialData).toHaveBeenCalled();
    expect(mockMarkTodayAsLearned).toHaveBeenCalled();
    expect(mockSetDafStudyStatus).not.toHaveBeenCalled();
    expect(mockScheduleSnoozeReminder).not.toHaveBeenCalled();
  });

  it('still dismisses tray if markTodayAsLearned throws an error', async () => {
    mockMarkTodayAsLearned.mockImplementationOnce(() => {
      throw new Error('Database write failed');
    });

    await handleStudyReminderResponse({
      actionIdentifier: 'finish-daf',
      notificationId: 'notif-fail',
    });

    expect(mockCaptureException).toHaveBeenCalled();
    expect(mockDismissReminderFromTray).toHaveBeenCalledWith('notif-fail');
  });

  it('dismisses and schedules snooze for later', async () => {
    await handleStudyReminderResponse({
      actionIdentifier: 'later',
      notificationId: 'notif-2',
    });

    expect(mockDismissReminderFromTray).toHaveBeenCalledWith('notif-2');
    expect(mockScheduleSnoozeReminder).toHaveBeenCalledWith(true);
    expect(mockMarkTodayAsLearned).not.toHaveBeenCalled();
  });

  it('focuses home and dismisses reminder for default body tap', async () => {
    await handleStudyReminderResponse({
      actionIdentifier: 'expo.modules.notifications.actions.DEFAULT',
      notificationId: 'notif-3',
    });

    expect(mockDismissReminderFromTray).toHaveBeenCalledWith('notif-3');
    expect(mockLoadInitialData).toHaveBeenCalled();
    expect(mockRequestHomeTabFocus).toHaveBeenCalled();
  });

  it('queues the daf instead of focusing home when the setting is on', async () => {
    mockGetSettings.mockReturnValueOnce({ notification_sound_enabled: 1, notification_opens_daf: 1 } as never);
    const target = { masechetEn: 'Berachot', masechetHe: 'ברכות', dafNum: 5, amud: 'a' };

    await handleStudyReminderResponse({
      actionIdentifier: 'expo.modules.notifications.actions.DEFAULT',
      notificationId: 'notif-4',
      response: { notification: { request: { content: { data: target } } } },
    });

    expect(mockQueuePendingDafOpen).toHaveBeenCalledWith(target, 'notif-4');
    expect(mockRequestHomeTabFocus).not.toHaveBeenCalled();
  });

  it('falls back to home when the setting is on but data is missing', async () => {
    mockGetSettings.mockReturnValueOnce({ notification_sound_enabled: 1, notification_opens_daf: 1 } as never);

    await handleStudyReminderResponse({
      actionIdentifier: 'expo.modules.notifications.actions.DEFAULT',
      notificationId: 'notif-5',
      response: {},
    });

    expect(mockQueuePendingDafOpen).not.toHaveBeenCalled();
    expect(mockRequestHomeTabFocus).toHaveBeenCalled();
  });
});
