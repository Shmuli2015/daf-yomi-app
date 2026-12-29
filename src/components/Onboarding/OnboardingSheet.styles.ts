import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingSheetStyles(theme: Theme) {
  return StyleSheet.create({
    sheet: {
      flexShrink: 1,
      marginTop: -theme.radius.xl,
      paddingTop: 24,
      paddingHorizontal: 20,
      borderTopLeftRadius: theme.radius.xl,
      borderTopRightRadius: theme.radius.xl,
      backgroundColor: theme.colors.background,
      direction: 'rtl',
    },
    scroll: {
      flexGrow: 0,
      flexShrink: 1,
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      color: theme.colors.primary,
      width: '100%',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    subtitle: {
      marginTop: 4,
      marginBottom: 20,
      fontSize: 15,
      lineHeight: 22,
      color: theme.colors.textSecondary,
      width: '100%',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
  });
}
