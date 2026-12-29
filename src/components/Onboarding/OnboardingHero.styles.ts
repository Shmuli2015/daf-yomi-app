import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingHeroStyles(theme: Theme) {
  return StyleSheet.create({
    hero: {
      flex: 1,
      minHeight: 200,
      paddingHorizontal: 20,
      paddingBottom: theme.radius.xl + 8,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 40,
      direction: 'rtl',
    },
    skipButton: {
      paddingVertical: 8,
      paddingHorizontal: 4,
    },
    skipText: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.goldLight,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    artArea: {
      flex: 1,
      justifyContent: 'center',
      overflow: 'hidden',
    },
    artAreaNearSheet: {
      justifyContent: 'flex-end',
      paddingBottom: 8,
    },
    art: {
      flexShrink: 0,
      alignItems: 'center',
    },
  });
}
