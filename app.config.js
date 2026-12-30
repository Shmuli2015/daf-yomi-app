const { version } = require('./package.json');

const buildProfile = process.env.EAS_BUILD_PROFILE;
const isPreviewBuild = buildProfile === 'preview';
const isDebugBuild = buildProfile === 'debug';
const isSideloadBuild = isPreviewBuild || isDebugBuild;

module.exports = {
  expo: {
    name: isDebugBuild ? 'מסע דף (בדיקה)' : 'מסע דף',
    slug: 'daf-yomi-app',
    scheme: isDebugBuild ? 'dafyomi-debug' : 'dafyomi',
    version,
    orientation: 'portrait',
    icon: isDebugBuild ? './assets/icon-debug.png' : './assets/icon.png',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    ios: {
      supportsTablet: true,
    },
    android: {
      package: isDebugBuild ? 'com.masadaf.app.debug' : 'com.masadaf.app',
      adaptiveIcon: {
        foregroundImage: isDebugBuild ? './assets/adaptive-icon-debug.png' : './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      predictiveBackGestureEnabled: false,
      permissions: isSideloadBuild
        ? ['SCHEDULE_EXACT_ALARM', 'REQUEST_INSTALL_PACKAGES']
        : ['SCHEDULE_EXACT_ALARM'],
      blockedPermissions: isDebugBuild ? [] : ['android.permission.SYSTEM_ALERT_WINDOW'],
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins: [
      'expo-sqlite',
      '@react-native-community/datetimepicker',
      'expo-font',
      [
        'expo-notifications',
        {
          icon: './assets/icon.png',
          color: '#C9963C',
        },
      ],
      'expo-sharing',
      'expo-status-bar',
      [
        'expo-image-picker',
        {
          photosPermission: 'כדי לצרף צילום מסך לפנייה לתמיכה.',
        },
      ],
      './plugins/withAndroidBuildOptimization.js',
      './plugins/withFoojayPluginPortal.js',
      './plugins/withDismissNotificationOnAction.js',
      [
        '@sentry/react-native/expo',
        {
          url: 'https://de.sentry.io/',
          organization: 'shmuli',
          project: 'react-native',
        },
      ],
    ],
    extra: {
      eas: {
        projectId: 'ee12a724-804d-4143-8983-39e2e74f4339',
      },
      /** GitHub Releases API: public repo, no token required */
      githubOwner: 'Shmuli2015',
      githubRepo: 'daf-yomi-app',
      /** APK asset prefix on releases (מסע דף → masa-daf-1.2.3.apk) */
      releaseApkBasename: 'masa-daf',
      updateCheckEnabled: isPreviewBuild,
      downloadPageUrl: 'https://shmuli2015.github.io/daf-yomi-app/',
      privacyPolicyUrl: 'https://shmuli2015.github.io/daf-yomi-app/privacy.html',
      sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN || '',
      playTrack: process.env.EXPO_PUBLIC_PLAY_TRACK || '',
      buildProfile: process.env.EAS_BUILD_PROFILE || '',
      supportFormUrl: process.env.EXPO_PUBLIC_SUPPORT_FORM_URL || '',
    },
  },
};
