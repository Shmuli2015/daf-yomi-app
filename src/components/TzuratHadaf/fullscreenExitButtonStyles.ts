import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createFullscreenExitButtonStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      position: 'absolute',
      right: 16,
      zIndex: 9999,
      elevation: 10,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      opacity: 0.92,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: theme.radius.full,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 6,
      direction: 'rtl',
      ...theme.shadow.cardMedium,
    },
    locationLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textMuted,
      maxWidth: 130,
    },
    divider: {
      width: StyleSheet.hairlineWidth,
      height: 14,
      backgroundColor: theme.colors.border,
    },
    text: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.accent,
    },
  });
}
