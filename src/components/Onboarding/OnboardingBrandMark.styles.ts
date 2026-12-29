import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingBrandMarkStyles(theme: Theme) {
  return StyleSheet.create({
    wrap: {
      alignItems: 'center',
    },
    name: {
      marginTop: 24,
      fontSize: 34,
      fontWeight: '900',
      color: theme.colors.goldLight,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    tagline: {
      marginTop: 2,
      fontSize: 15,
      color: theme.colors.white,
      opacity: 0.75,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
  });
}
