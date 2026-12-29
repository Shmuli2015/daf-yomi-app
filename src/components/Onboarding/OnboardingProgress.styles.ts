import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingProgressStyles(theme: Theme) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      direction: 'rtl',
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.white,
      opacity: 0.25,
    },
    dotReached: {
      backgroundColor: theme.colors.accent,
      opacity: 1,
    },
    dotCurrent: {
      width: 24,
    },
  });
}
