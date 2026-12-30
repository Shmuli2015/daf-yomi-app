import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createPersonalMasechetPickerSearchStyles(theme: Theme) {
  return StyleSheet.create({
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 12,
      marginHorizontal: 20,
      marginBottom: 12,
      direction: 'rtl',
    },
    searchInput: {
      flex: 1,
      paddingVertical: 10,
      fontSize: 15,
      color: theme.colors.textPrimary,
      textAlign: 'right',
      writingDirection: 'rtl',
    },
  });
}
