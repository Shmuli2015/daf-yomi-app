import { StyleSheet, Platform } from 'react-native';
import type { Theme } from '../../theme';

export function createGuideReaderLegendCardStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      marginTop: 6,
      marginBottom: 10,
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      direction: 'rtl',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 10,
      direction: 'rtl',
    },
    headerTitle: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.colors.primary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      direction: 'rtl',
    },
    item: {
      width: '48.4%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: theme.colors.background,
      borderRadius: 10,
      paddingHorizontal: 9,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: theme.colors.border,
      direction: 'rtl',
    },
    iconBox: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: theme.colors.accentLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textWrap: {
      flex: 1,
    },
    itemLabel: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    itemHint: {
      fontSize: 10.5,
      color: theme.colors.textMuted,
      marginTop: 1,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
  });
}
