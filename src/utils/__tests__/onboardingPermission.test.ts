const mockGetNotificationPermissionStatus = jest.fn();
const mockRequestNotificationPermission = jest.fn();

jest.mock('../notificationPermission', () => ({
  getNotificationPermissionStatus: mockGetNotificationPermissionStatus,
  requestNotificationPermission: mockRequestNotificationPermission,
}));

import { resolveOnboardingPermission } from '../onboardingPermission';

describe('resolveOnboardingPermission', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('does not request permission when the reminder is off', async () => {
    mockGetNotificationPermissionStatus.mockResolvedValue('undetermined');

    await expect(resolveOnboardingPermission(false)).resolves.toEqual({
      notificationsEnabled: false,
      permissionStatus: 'undetermined',
      shouldSchedule: false,
    });
    expect(mockRequestNotificationPermission).not.toHaveBeenCalled();
  });

  it('requests permission and schedules when the reminder is on and granted', async () => {
    mockGetNotificationPermissionStatus.mockResolvedValue('undetermined');
    mockRequestNotificationPermission.mockResolvedValue('granted');

    await expect(resolveOnboardingPermission(true)).resolves.toEqual({
      notificationsEnabled: true,
      permissionStatus: 'granted',
      shouldSchedule: true,
    });
    expect(mockRequestNotificationPermission).toHaveBeenCalledTimes(1);
  });

  it('turns the reminder off when permission is denied', async () => {
    mockGetNotificationPermissionStatus.mockResolvedValue('undetermined');
    mockRequestNotificationPermission.mockResolvedValue('denied');

    await expect(resolveOnboardingPermission(true)).resolves.toEqual({
      notificationsEnabled: false,
      permissionStatus: 'denied',
      shouldSchedule: false,
    });
  });

  it('requests permission when Android reports denied before the first prompt', async () => {
    mockGetNotificationPermissionStatus.mockResolvedValue('denied');
    mockRequestNotificationPermission.mockResolvedValue('granted');

    await expect(resolveOnboardingPermission(true)).resolves.toEqual({
      notificationsEnabled: true,
      permissionStatus: 'granted',
      shouldSchedule: true,
    });
    expect(mockRequestNotificationPermission).toHaveBeenCalledTimes(1);
  });

  it('skips the system prompt when permission is already granted', async () => {
    mockGetNotificationPermissionStatus.mockResolvedValue('granted');

    await expect(resolveOnboardingPermission(true)).resolves.toEqual({
      notificationsEnabled: true,
      permissionStatus: 'granted',
      shouldSchedule: true,
    });
    expect(mockRequestNotificationPermission).not.toHaveBeenCalled();
  });
});
