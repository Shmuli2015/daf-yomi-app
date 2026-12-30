import React, { useMemo } from 'react';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { I18nManager, useColorScheme } from 'react-native';
import RootNavigator from './src/navigation/RootNavigator';

import { useAppStore } from './src/store/useAppStore';
import * as Notifications from 'expo-notifications';
import { useNotificationsSetup } from './src/hooks/useNotificationsSetup';
import { useAppInitialization } from './src/hooks/useAppInitialization';
import { useAutoBackup } from './src/hooks/useAutoBackup';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SplashScreen from './src/components/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import AppInitErrorScreen from './src/components/AppInitErrorScreen';
import { shouldShowOnboarding } from './src/utils/onboarding';
import AppProgressLoadBanner from './src/components/AppProgressLoadBanner';
import { ThemeProvider, ThemeMode, resolveThemeScheme, getNavigationThemeColors } from './src/theme';

import SystemChromeThemeSync from './src/components/SystemChromeThemeSync';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { AppUpdateProvider } from './src/context/AppUpdateProvider';
import { navigationRef } from './src/navigation/navigationRef';
import AppErrorBoundary from './src/components/AppErrorBoundary';
import { initSentry, Sentry, captureException } from './src/services/sentry';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const sentryEnabled = initSentry();

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

if (!isExpoGo) {
  void Notifications.setNotificationCategoryAsync('study-reminder', [
    {
      identifier: 'finish-daf',
      buttonTitle: 'סיימתי את הדף!',
      options: { opensAppToForeground: false },
    },
    {
      identifier: 'later',
      buttonTitle: 'הזכר לי עוד שעה',
      options: { opensAppToForeground: false },
    },
  ]).catch(error => {
    captureException(error);
  });
}

function App() {
  const {
    isReady,
    showSplash,
    initError,
    progressLoadFailed,
    onSplashFinish,
    retryInitialization,
    retryProgressLoad,
  } = useAppInitialization();
  const appReady = isReady && !initError;
  useAutoBackup(appReady);
  const themeMode = (useAppStore(state => state.settings?.theme_mode) || 'system') as ThemeMode;
  const storeReady = useAppStore(state => state.isAppReady);
  const onboardingCompleted = useAppStore(state => state.settings?.onboarding_completed);
  const showOnboarding = storeReady && !initError && shouldShowOnboarding(onboardingCompleted);
  const hideNavigatorForOnboarding = showOnboarding && !showSplash;
  const systemScheme = (useColorScheme() || 'dark') as 'dark' | 'light';
  useNotificationsSetup(appReady);

  const isDark = resolveThemeScheme(themeMode, systemScheme) === 'dark';
  const resolvedNavigationTheme = useMemo(() => {
    const baseTheme = isDark ? DarkTheme : DefaultTheme;
    return {
      ...baseTheme,
      dark: isDark,
      colors: {
        ...baseTheme.colors,
        ...getNavigationThemeColors(themeMode, systemScheme),
      },
    };
  }, [isDark, systemScheme, themeMode]);

  return (
    <SafeAreaProvider>
      <ThemeProvider mode={themeMode}>
        <AppErrorBoundary>
          <SystemChromeThemeSync themeMode={themeMode} />
          <AppUpdateProvider>
            {initError ? (
              showSplash ? null : <AppInitErrorScreen onRetry={retryInitialization} />
            ) : hideNavigatorForOnboarding ? null : (
              <NavigationContainer ref={navigationRef} theme={resolvedNavigationTheme}>
                <RootNavigator />
              </NavigationContainer>
            )}
            {progressLoadFailed && !initError && !showSplash && (
              <AppProgressLoadBanner onRetry={retryProgressLoad} />
            )}
            {showOnboarding && !showSplash ? <OnboardingScreen /> : null}
            {showSplash && (
              <SplashScreen isReady={isReady} onFinish={onSplashFinish} />
            )}
          </AppUpdateProvider>
        </AppErrorBoundary>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default sentryEnabled ? Sentry.wrap(App) : App;
