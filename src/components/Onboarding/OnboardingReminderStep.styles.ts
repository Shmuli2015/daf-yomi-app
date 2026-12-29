import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingReminderStepStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      paddingHorizontal: 16,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      direction: 'rtl',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      minHeight: 64,
      direction: 'rtl',
    },
    timeRow: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    label: {
      fontSize: 17,
      fontWeight: '800',
      color: theme.colors.primary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    timeValue: {
      fontSize: 24,
      fontWeight: '900',
      color: theme.colors.accentText,
    },
    note: {
      marginTop: 12,
      fontSize: 14,
      lineHeight: 20,
      color: theme.colors.textSecondary,
      width: '100%',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
  });
}
