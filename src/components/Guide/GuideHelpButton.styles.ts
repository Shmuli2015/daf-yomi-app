import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createGuideHelpButtonStyles(theme: Theme) {
  return StyleSheet.create({
    button: {
      width: 34,
      height: 34,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...theme.shadow.card,
    },
  });
}
