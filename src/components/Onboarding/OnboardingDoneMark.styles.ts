import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingDoneMarkStyles(theme: Theme) {
  return StyleSheet.create({
    circle: {
      width: 120,
      height: 120,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
      ...theme.shadow.gold,
    },
  });
}
