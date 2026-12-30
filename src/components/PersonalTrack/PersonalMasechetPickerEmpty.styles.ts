import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createPersonalMasechetPickerEmptyStyles(theme: Theme) {
  return StyleSheet.create({
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 28,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surface,
    },
    emptyStateText: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.textSecondary,
      textAlign: Platform.OS === 'web' ? 'right' : 'center',
      writingDirection: 'rtl',
      width: '100%',
    },
  });
}
