import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
  type NotificationPermissionStatus,
} from './notificationPermission';

export type OnboardingPermissionResult = {
  notificationsEnabled: boolean;
  permissionStatus: NotificationPermissionStatus;
  shouldSchedule: boolean;
};

export async function resolveOnboardingPermission(
  reminderEnabled: boolean,
): Promise<OnboardingPermissionResult> {
  if (!reminderEnabled) {
    const permissionStatus = await getNotificationPermissionStatus();
    return {
      notificationsEnabled: false,
      permissionStatus,
      shouldSchedule: false,
    };
  }

  let permissionStatus = await getNotificationPermissionStatus();
  if (permissionStatus !== 'granted') {
    permissionStatus = await requestNotificationPermission();
  }

  if (permissionStatus === 'granted') {
    return {
      notificationsEnabled: true,
      permissionStatus,
      shouldSchedule: true,
    };
  }

  return {
    notificationsEnabled: false,
    permissionStatus,
    shouldSchedule: false,
  };
}
