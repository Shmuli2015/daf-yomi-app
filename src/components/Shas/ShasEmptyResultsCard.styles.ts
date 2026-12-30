import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createShasEmptyResultsCardStyles(theme: Theme) {
  const textAlign = Platform.OS === 'web' ? 'right' : 'left';

  return StyleSheet.create({
    card: {
      marginTop: 16,
      padding: 18,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      gap: 10,
      direction: 'rtl',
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
    button: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.accent,
      borderRadius: theme.radius.md,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    buttonText: {
      color: theme.colors.white,
      fontSize: 13,
      fontWeight: '800',
    },
  });
}
