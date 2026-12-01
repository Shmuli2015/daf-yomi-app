import { StyleSheet, Platform } from 'react-native';
import type { Theme } from '../../theme';

export function createGuideQuickStartCardStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: 16,
      padding: 14,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
      direction: 'rtl',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
      direction: 'rtl',
    },
    headerIconBox: {
      width: 30,
      height: 30,
      borderRadius: 9,
      backgroundColor: theme.colors.accentLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTextWrap: {
      flex: 1,
    },
    title: {
      fontSize: 14.5,
      fontWeight: '800',
      color: theme.colors.primary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    subtitle: {
      fontSize: 11.5,
      color: theme.colors.textMuted,
      marginTop: 1,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    stepsList: {
      gap: 8,
    },
    stepRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      backgroundColor: theme.colors.background,
      borderRadius: 12,
      padding: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
      direction: 'rtl',
    },
    stepBadge: {
      width: 26,
      height: 26,
      borderRadius: 8,
      backgroundColor: theme.colors.accentLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    },
    stepTextWrap: {
      flex: 1,
    },
    stepTitle: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    stepDesc: {
      fontSize: 12,
      lineHeight: 18,
      color: theme.colors.textSecondary,
      marginTop: 2,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
  });
}
