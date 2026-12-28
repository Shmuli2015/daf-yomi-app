const mockGetAllScheduled = jest.fn();

jest.mock('expo-notifications', () => ({
  getAllScheduledNotificationsAsync: mockGetAllScheduled,
}));

import { hasScheduledStudyReminder } from '../scheduledStudyReminder';

describe('hasScheduledStudyReminder', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns true when at least one reminder is scheduled', async () => {
    mockGetAllScheduled.mockResolvedValue([{ identifier: 'study-reminder' }]);
    await expect(hasScheduledStudyReminder()).resolves.toBe(true);
  });

  it('returns false when no reminder is scheduled', async () => {
    mockGetAllScheduled.mockResolvedValue([]);
    await expect(hasScheduledStudyReminder()).resolves.toBe(false);
  });

  it('returns false when the scheduled notification query fails', async () => {
    mockGetAllScheduled.mockRejectedValue(new Error('notifications unavailable'));
    await expect(hasScheduledStudyReminder()).resolves.toBe(false);
  });
});
