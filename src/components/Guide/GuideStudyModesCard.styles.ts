import { StyleSheet, Platform } from 'react-native';
import type { Theme } from '../../theme';

export function createGuideStudyModesCardStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      marginTop: 10,
      marginBottom: 6,
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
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
    rows: {
      gap: 8,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      backgroundColor: theme.colors.background,
      borderRadius: 10,
      padding: 10,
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
      marginTop: 1,
    },
    textWrap: {
      flex: 1,
    },
    rowTitle: {
      fontSize: 12.5,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    rowDesc: {
      fontSize: 12,
      lineHeight: 18,
      color: theme.colors.textSecondary,
      marginTop: 2,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
  });
}
