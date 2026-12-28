import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../theme';

export function createAppProgressLoadBannerStyles(theme: Theme) {
  return StyleSheet.create({
    wrap: {
      position: 'absolute',
      left: 12,
      right: 12,
      zIndex: 20,
    },
    banner: {
      direction: 'rtl',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: 12,
      paddingHorizontal: 14,
      gap: 10,
      ...theme.shadow.card,
    },
    message: {
      width: '100%',
      alignSelf: 'stretch',
      color: theme.colors.textPrimary,
      fontSize: 14,
      lineHeight: 21,
      fontWeight: '600',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    button: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.accent,
      borderRadius: theme.radius.sm,
      paddingVertical: 8,
      paddingHorizontal: 12,
    },
    buttonPressed: {
      opacity: 0.88,
    },
    buttonText: {
      color: theme.colors.onAccent,
      fontSize: 13,
      fontWeight: '800',
      textAlign: 'center',
      writingDirection: 'rtl',
    },
  });
}
