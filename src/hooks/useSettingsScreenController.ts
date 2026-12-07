import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useShallow } from 'zustand/react/shallow';
import type { SettingsModalsProps } from '../components/Settings/Modals/SettingsModals';
import type { SettingsScrollContentProps } from '../components/Settings/settingsScrollContent.types';
import type { MainTabParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { useOfflinePrefetch } from './useOfflinePrefetch';
import { useReaderFontSize } from './useReaderFontSize';
import type { SettingsSectionKey } from './useSettingsAccordion';
import { useSettingsAppUpdates } from './useSettingsAppUpdates';
import { useSettingsBackup } from './useSettingsBackup';
import { useSettingsDisplayPrefs } from './useSettingsDisplayPrefs';
import { useSettingsFeedback } from './useSettingsFeedback';
import { useSettingsNotifications } from './useSettingsNotifications';
import { useSettingsReaderPrefs } from './useSettingsReaderPrefs';
import { useSettingsReset } from './useSettingsReset';
import { useStorageCache } from './useStorageCache';

export function useSettingsScreenController() {
  const route = useRoute<RouteProp<MainTabParamList, 'Settings'>>();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList, 'Settings'>>();
  const [requestedSection, setRequestedSection] = useState<SettingsSectionKey | null>(null);

  useFocusEffect(
    useCallback(() => {
      const section = route.params?.openSection;
      if (!section) return;
      setRequestedSection(section);
      navigation.setParams({ openSection: undefined });
    }, [navigation, route.params?.openSection]),
  );

  const handleRequestedSectionHandled = useCallback(() => {
    setRequestedSection(null);
  }, []);

  const settings = useAppStore((s) => s.settings);
  const actions = useAppStore(
    useShallow((s) => ({
      updateNotificationSettings: s.updateNotificationSettings,
      updateThemeMode: s.updateThemeMode,
      setUpdateAutoPromptEnabled: s.setUpdateAutoPromptEnabled,
      setShowCalendarDafEnabled: s.setShowCalendarDafEnabled,
      setShowPersonalTrackBannerEnabled: s.setShowPersonalTrackBannerEnabled,
      setShowSecularDateEnabled: s.setShowSecularDateEnabled,
      setShowConfettiEnabled: s.setShowConfettiEnabled,
      setNotificationSoundEnabled: s.setNotificationSoundEnabled,
      setNotificationOpensDaf: s.setNotificationOpensDaf,
      setDafDayStartMode: s.setDafDayStartMode,
      setDafDayStartTime: s.setDafDayStartTime,
      setDafDayStartSchedules: s.setDafDayStartSchedules,
      markBackupExported: s.markBackupExported,
      importBackup: s.importBackup,
      resetDafYomiState: s.resetDafYomiState,
      resetPersonalTrackState: s.resetPersonalTrackState,
      clearReaderPositionsState: s.clearReaderPositionsState,
      resetAllState: s.resetAllState,
    })),
  );

  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showReaderViewModal, setShowReaderViewModal] = useState(false);
  const [showReaderThemeModal, setShowReaderThemeModal] = useState(false);

  const { feedback, showFeedback, clearFeedback } = useSettingsFeedback();
  const { fontSize, increase: onIncreaseFontSize, decrease: onDecreaseFontSize } =
    useReaderFontSize();
  const readerPrefs = useSettingsReaderPrefs();

  const displayPrefs = useSettingsDisplayPrefs({
    settings,
    updateThemeMode: actions.updateThemeMode,
    setShowCalendarDafEnabled: actions.setShowCalendarDafEnabled,
    setShowPersonalTrackBannerEnabled: actions.setShowPersonalTrackBannerEnabled,
    setShowSecularDateEnabled: actions.setShowSecularDateEnabled,
    setShowConfettiEnabled: actions.setShowConfettiEnabled,
    setDafDayStartMode: actions.setDafDayStartMode,
    setDafDayStartTime: actions.setDafDayStartTime,
    setDafDayStartSchedules: actions.setDafDayStartSchedules,
  });

  const notifications = useSettingsNotifications({
    settings,
    updateNotificationSettings: actions.updateNotificationSettings,
    showSecularDate: displayPrefs.showSecularDate,
    showConfettiPref: displayPrefs.showConfettiPref,
    onFeedback: showFeedback,
    setNotificationSoundEnabled: actions.setNotificationSoundEnabled,
    setNotificationOpensDaf: actions.setNotificationOpensDaf,
  });

  const backup = useSettingsBackup({
    onFeedback: showFeedback,
    importBackup: actions.importBackup,
    markBackupExported: actions.markBackupExported,
  });

  const appUpdates = useSettingsAppUpdates({
    onFeedback: showFeedback,
    setUpdateAutoPromptEnabled: actions.setUpdateAutoPromptEnabled,
  });

  const storageCache = useStorageCache({
    onFeedback: showFeedback,
  });

  const reset = useSettingsReset({
    resetDafYomiState: actions.resetDafYomiState,
    resetPersonalTrackState: actions.resetPersonalTrackState,
    clearReaderPositionsState: actions.clearReaderPositionsState,
    clearSavedTextsState: storageCache.executeClearCache,
    resetAllState: actions.resetAllState,
    onFeedback: showFeedback,
  });

  const offline = useOfflinePrefetch({
    onFeedback: showFeedback,
    onCompleted: () => {
      void storageCache.refreshStorageSize();
    },
  });

  const { handleClearCacheConfirm, refreshStorageSize } = storageCache;
  const { refreshPrefetchStatus } = offline;
  const { handleExecuteReset } = reset;

  const handleClearCacheConfirmAndRefresh = useCallback(async () => {
    await handleClearCacheConfirm();
    await refreshPrefetchStatus();
  }, [handleClearCacheConfirm, refreshPrefetchStatus]);

  const handleExecuteResetAndRefresh = useCallback(async () => {
    await handleExecuteReset();
    await refreshPrefetchStatus();
    await refreshStorageSize();
  }, [handleExecuteReset, refreshPrefetchStatus, refreshStorageSize]);

  const scrollContentProps: Omit<SettingsScrollContentProps, 'styles'> = {
    requestedSection,
    onRequestedSectionHandled: handleRequestedSectionHandled,
    notifications: {
      notificationsEnabled: notifications.notificationsEnabled,
      onNotificationsToggle: notifications.handleNotificationsToggle,
      exactAlarmStatus: notifications.exactAlarmStatus,
      onExactAlarmSettingsPress: notifications.handleExactAlarmSettingsPress,
      permissionStatus: notifications.permissionStatus,
      onNotificationPermissionPress: notifications.handleNotificationPermissionPress,
      notifMode: notifications.notifMode,
      onNotifModeChange: notifications.handleModeChange,
      hour: notifications.hour,
      minute: notifications.minute,
      daySchedules: notifications.daySchedules,
      onDailyTimePress: notifications.handleTimePickerOpen,
      onToggleDay: notifications.handleToggleDay,
      onEditDayTime: notifications.handleEditDayTime,
      soundEnabled: notifications.soundEnabled,
      onSoundToggle: notifications.handleSoundToggle,
      opensDafEnabled: notifications.opensDafEnabled,
      onOpensDafToggle: notifications.handleOpensDafToggle,
    },
    reader: {
      readerViewMode: readerPrefs.readerViewMode,
      onReaderViewModePress: () => setShowReaderViewModal(true),
      readerTheme: readerPrefs.readerTheme,
      onReaderThemePress: () => setShowReaderThemeModal(true),
      gemaraNikud: readerPrefs.gemaraNikud,
      onGemaraNikudToggle: readerPrefs.handleGemaraNikudToggle,
      showChavrutaNotes: readerPrefs.showChavrutaNotes,
      onChavrutaNotesToggle: readerPrefs.handleChavrutaNotesToggle,
      hapticsEnabled: readerPrefs.hapticsEnabled,
      onHapticsToggle: readerPrefs.handleHapticsToggle,
      keepScreenAwake: readerPrefs.keepScreenAwake,
      onKeepScreenAwakeToggle: readerPrefs.handleKeepScreenAwakeToggle,
      fontSize,
      onIncreaseFontSize,
      onDecreaseFontSize,
    },
    display: {
      themeMode: displayPrefs.themeMode,
      onThemeModalOpen: () => setShowThemeModal(true),
      dafDayStartMode: displayPrefs.dafDayStartMode,
      dafDayStartHour: displayPrefs.dafDayStartHour,
      dafDayStartMinute: displayPrefs.dafDayStartMinute,
      dafDayStartSchedules: displayPrefs.dafDayStartSchedules,
      onDafDayStartModeOpen: displayPrefs.openDafDayStartModeModal,
      onDafDayStartTimeOpen: displayPrefs.openDafDayStartTimePicker,
      onEditDafDayStartDay: displayPrefs.handleEditDafDayStartDay,
      showSecularDate: displayPrefs.showSecularDate,
      onSecularDateToggle: displayPrefs.handleSecularDateToggle,
      showCalendarDaf: displayPrefs.showCalendarDaf,
      onCalendarDafToggle: displayPrefs.handleCalendarDafToggle,
      showPersonalTrackBannerPref: displayPrefs.showPersonalTrackBannerPref,
      onPersonalTrackBannerToggle: displayPrefs.handlePersonalTrackBannerToggle,
      showConfettiPref: displayPrefs.showConfettiPref,
      onConfettiToggle: displayPrefs.handleConfettiToggle,
    },
    offline: {
      dayCount: offline.dayCount,
      daysStatus: offline.daysStatus,
      dafYomiMasechet: offline.dafYomiMasechet,
      personalMasechet: offline.personalMasechet,
      isPrefetching: offline.isPrefetching,
      prefetchProgress: offline.prefetchProgress,
      activeTargetLabel: offline.activeTargetLabel,
      offlinePrefetchStatusLabel: offline.prefetchStatus?.label ?? null,
      storageSizeFormatted: storageCache.storageSizeFormatted,
      onDownloadDays: offline.startDaysPrefetch,
      onDownloadMasechet: offline.startMasechetPrefetch,
      onCancelDownload: offline.cancelPrefetch,
      onClearCacheOpen: storageCache.openClearCacheModal,
    },
    backupData: {
      lastBackupAt: settings?.last_backup_at ?? null,
      autoBackupAvailable: Platform.OS === 'android',
      autoBackupEnabled: settings?.auto_backup_enabled === 1,
      autoBackupInterval: settings?.auto_backup_interval ?? undefined,
      autoBackupFailed: settings?.auto_backup_failed === 1,
      autoBackupIssue: settings?.auto_backup_issue ?? null,
      onAutoBackupToggle: Platform.OS === 'android' ? backup.handleAutoBackupToggle : undefined,
      onAutoBackupIntervalChange:
        Platform.OS === 'android' ? backup.handleAutoBackupIntervalChange : undefined,
      onChangeAutoBackupFolder:
        Platform.OS === 'android' ? backup.handleChangeAutoBackupFolder : undefined,
      onSaveBackupToFile: backup.handleSaveBackupToFile,
      onShareBackup: backup.handleShareBackup,
      onImportBackup: backup.handleImportBackupPick,
      onResetModalOpen: reset.openResetModal,
    },
    helpUpdates: {
      onGuideModalOpen: () => setShowGuideModal(true),
      updateAutoPromptEnabled: appUpdates.updatesConfigured
        ? settings?.update_auto_prompt_enabled === 1
        : undefined,
      onUpdateAutoPromptToggle: appUpdates.updatesConfigured
        ? appUpdates.handleUpdateAutoPromptToggle
        : undefined,
      onCheckAppUpdate: appUpdates.updatesConfigured
        ? appUpdates.handleCheckAppUpdates
        : undefined,
      onShareDownloadLink: appUpdates.handleShareDownloadLink,
      onShowWhatsNew: appUpdates.handleShowWhatsNew,
      onOpenStoreMigration: appUpdates.handleOpenStoreMigration,
      onEmailCopied: () =>
        showFeedback({
          title: 'הכתובת הועתקה',
          message: 'אפשר להדביק אותה בכל אפליקציית דוא״ל.',
          iconName: 'copy-outline',
          toast: true,
          autoCloseMs: 2500,
        }),
      onFeedback: showFeedback,
    },
    dev: {
      showDevSection: __DEV__,
      scheduledCount: notifications.scheduledCount,
      onTestNotification: notifications.handleTestNotification,
      onCheckScheduled: notifications.handleCheckScheduled,
      onProbeGithubRelease: __DEV__ ? appUpdates.probeGithubRelease : undefined,
    },
  };

  const modalsProps: SettingsModalsProps = {
    themeMode: displayPrefs.themeMode,
    showThemeModal,
    onThemeModalClose: () => setShowThemeModal(false),
    onThemeModeSelect: displayPrefs.handleThemeModeSelect,
    dafDayStartMode: displayPrefs.dafDayStartMode,
    showDafDayStartModeModal: displayPrefs.showDafDayStartModeModal,
    onDafDayStartModeModalClose: displayPrefs.closeDafDayStartModeModal,
    onDafDayStartModeSelect: displayPrefs.handleDafDayStartModeSelect,
    showDafDayStartTimePicker: displayPrefs.showDafDayStartTimePicker,
    onDafDayStartTimePickerClose: displayPrefs.closeDafDayStartTimePicker,
    dafDayStartHour: displayPrefs.dafDayStartTimePickerHour,
    dafDayStartMinute: displayPrefs.dafDayStartTimePickerMinute,
    dafDayStartTimePickerTitle: displayPrefs.dafDayStartTimePickerTitle,
    onDafDayStartTimeSave: displayPrefs.handleDafDayStartTimeSave,
    onDafDayStartApplyToAllDays: displayPrefs.canApplyDafDayStartToAllDays
      ? displayPrefs.handleApplyDafDayStartTimeToAllDays
      : undefined,
    showGuideModal,
    onGuideModalClose: () => setShowGuideModal(false),
    showTimePicker: notifications.showTimePicker,
    onTimePickerClose: notifications.handleTimePickerClose,
    timePickerHour:
      notifications.editingDay !== null
        ? notifications.daySchedules[notifications.editingDay].hour
        : notifications.hour,
    timePickerMinute:
      notifications.editingDay !== null
        ? notifications.daySchedules[notifications.editingDay].minute
        : notifications.minute,
    onTimeSave: notifications.handleTimeSave,
    timePickerTitle: notifications.timePickerTitle,
    onTimePickerDisable:
      notifications.editingDay !== null ? notifications.handleDisableEditingDay : undefined,
    onTimePickerApplyToActiveDays:
      notifications.editingDay !== null ? notifications.handleApplyTimeToActiveDays : undefined,
    showResetModal: reset.showResetModal,
    onResetModalClose: reset.closeResetModal,
    onConfirmReset: reset.handleSelectResetOption,
    showResetConfirmModal: reset.showResetConfirmModal,
    resetConfirmTitle: reset.resetConfirmTexts.title,
    resetConfirmMessage: reset.resetConfirmTexts.message,
    onResetConfirmClose: reset.handleCancelResetConfirm,
    onExecuteReset: handleExecuteResetAndRefresh,
    showBackupImportModal: backup.showBackupImportModal,
    backupPreview: backup.backupPreview,
    onBackupImportMerge: backup.handleBackupImportMerge,
    onBackupImportReplace: backup.handleBackupImportReplace,
    onBackupImportCancel: backup.clearBackupImportState,
    showClearCacheModal: storageCache.showClearCacheModal,
    clearCacheSizeFormatted: storageCache.storageSizeFormatted,
    isClearingCache: storageCache.isClearing,
    onClearCacheConfirm: handleClearCacheConfirmAndRefresh,
    onClearCacheClose: storageCache.closeClearCacheModal,
    readerViewMode: readerPrefs.readerViewMode,
    showReaderViewModal,
    onReaderViewModalClose: () => setShowReaderViewModal(false),
    onReaderViewModeSelect: readerPrefs.handleReaderViewModeSelect,
    readerTheme: readerPrefs.readerTheme,
    showReaderThemeModal,
    onReaderThemeModalClose: () => setShowReaderThemeModal(false),
    onReaderThemeSelect: readerPrefs.handleReaderThemeSelect,
  };

  return {
    settings,
    feedback,
    clearFeedback,
    scrollContentProps,
    modalsProps,
  };
}
