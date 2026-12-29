import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingNotificationPreviewStyles(theme: Theme) {
  return StyleSheet.create({
    wrap: {
      alignSelf: 'stretch',
      alignItems: 'center',
      direction: 'rtl',
    },
    clock: {
      fontSize: 72,
      fontWeight: '200',
      color: theme.colors.goldLight,
      marginBottom: 20,
    },
    card: {
      alignSelf: 'stretch',
      padding: 18,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.cardFrameBorder,
    },
    cardDisabled: {
      backgroundColor: 'transparent',
      borderStyle: 'dashed',
      borderColor: theme.colors.textMuted,
    },
    textDisabled: {
      color: theme.colors.white,
      opacity: 0.75,
    },
    appRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
    },
    appName: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textSecondary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    title: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      width: '100%',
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
    actionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 24,
      rowGap: 8,
      marginTop: 12,
    },
    action: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.colors.accentText,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    caption: {
      marginTop: 12,
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.white,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
  });
}
