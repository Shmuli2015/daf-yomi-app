import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createPersonalHomeUnavailableViewStyles(theme: Theme) {
  const textAlign = Platform.OS === 'web' ? 'right' : 'center';

  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    safeArea: {
      flex: 1,
    },
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 28,
      gap: 10,
    },
    title: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      textAlign,
      writingDirection: 'rtl',
      width: '100%',
    },
    body: {
      fontSize: 13,
      lineHeight: 20,
      color: theme.colors.textSecondary,
      textAlign,
      writingDirection: 'rtl',
      width: '100%',
    },
  });
}
