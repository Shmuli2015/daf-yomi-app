import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingChoiceCardStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 16,
      borderRadius: theme.radius.lg,
      borderWidth: 2,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      marginBottom: 12,
      direction: 'rtl',
    },
    cardSelected: {
      borderColor: theme.colors.accent,
      backgroundColor: theme.colors.accentLight,
    },
    checkHidden: {
      opacity: 0,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.accentLight,
    },
    textWrap: {
      flex: 1,
    },
    title: {
      fontSize: 17,
      fontWeight: '800',
      color: theme.colors.primary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    body: {
      marginTop: 4,
      fontSize: 14,
      lineHeight: 20,
      color: theme.colors.textSecondary,
      width: '100%',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
  });
}
