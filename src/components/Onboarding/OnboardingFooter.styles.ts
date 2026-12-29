import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingFooterStyles(theme: Theme) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'stretch',
      justifyContent: 'space-between',
      gap: 12,
      marginTop: 16,
      direction: 'rtl',
    },
    backButton: {
      flex: 1,
      minHeight: 52,
      paddingVertical: 14,
      paddingHorizontal: 18,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    primaryButton: {
      flex: 1,
      minHeight: 52,
      backgroundColor: theme.colors.accent,
      borderRadius: theme.radius.lg,
      paddingVertical: 14,
      paddingHorizontal: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryDisabled: {
      opacity: 0.45,
    },
    primaryText: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.colors.onAccent,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
  });
}
