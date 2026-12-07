import React, { useMemo } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import InfoModal from '../components/InfoModal';
import ScreenTopGradient from '../components/ScreenTopGradient';
import SettingsModals from '../components/Settings/Modals/SettingsModals';
import SettingsLoadingView from '../components/Settings/SettingsLoadingView';
import SettingsScrollContent from '../components/Settings/SettingsScrollContent';
import { createSettingsScreenStyles } from '../components/Settings/settingsScreenStyles';
import Toast from '../components/Toast';
import { useSettingsScreenController } from '../hooks/useSettingsScreenController';
import { useTheme } from '../theme';

export default function SettingsScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createSettingsScreenStyles(theme), [theme]);
  const { settings, feedback, clearFeedback, scrollContentProps, modalsProps } =
    useSettingsScreenController();

  if (!settings) {
    return <SettingsLoadingView />;
  }

  return (
    <View style={[styles.screenOuter, { backgroundColor: theme.colors.background }]}>
      <ScreenTopGradient />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.screenRoot}>
          <SettingsScrollContent styles={styles} {...scrollContentProps} />
        </View>

        <SettingsModals {...modalsProps} />

        <InfoModal
          compact={feedback?.compact}
          visible={feedback != null && !feedback.toast}
          onClose={clearFeedback}
          title={feedback?.title ?? ''}
          message={feedback?.message ?? ''}
          emphasis={feedback?.emphasis}
          iconName={feedback?.iconName}
          actionLabel={feedback?.actionLabel ?? 'הבנתי'}
          secondaryLabel={feedback?.secondaryLabel}
          onSecondary={feedback?.onSecondary}
        />
        <Toast
          visible={feedback?.toast === true}
          onClose={clearFeedback}
          title={feedback?.title ?? ''}
          message={feedback?.message ?? ''}
          iconName={feedback?.iconName}
        />
      </SafeAreaView>
    </View>
  );
}
