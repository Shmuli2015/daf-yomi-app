import { StyleSheet } from 'react-native';
import type { Theme } from '../theme';

export function createOnboardingScreenStyles(theme: Theme) {
  return StyleSheet.create({
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.colors.background,
      zIndex: 9000,
      direction: 'rtl',
    },
  });
}
