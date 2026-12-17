import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createReaderLoadStateStyles(theme: Theme) {
  return StyleSheet.create({
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      gap: 12,
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      textAlign: 'center',
      writingDirection: 'rtl',
      color: theme.colors.textPrimary,
    },
    subtitle: {
      fontSize: 13,
      textAlign: 'center',
      writingDirection: 'rtl',
      color: theme.colors.textMuted,
    },
    retryBtn: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: theme.radius.sm,
      marginTop: 8,
      backgroundColor: theme.colors.accent,
    },
    retryBtnText: {
      color: theme.colors.white,
      fontWeight: '700',
      fontSize: 14,
    },
    reportBtn: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: theme.radius.sm,
      marginTop: 8,
      borderWidth: 1,
    },
    reportBtnText: {
      fontWeight: '700',
      fontSize: 14,
      writingDirection: 'rtl',
    },
  });
}
