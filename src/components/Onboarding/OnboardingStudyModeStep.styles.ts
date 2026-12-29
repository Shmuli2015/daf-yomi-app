import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createOnboardingStudyModeStepStyles(theme: Theme) {
  return StyleSheet.create({
    summary: {
      marginTop: 4,
      fontSize: 14,
      color: theme.colors.textSecondary,
      width: '100%',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
  });
}
