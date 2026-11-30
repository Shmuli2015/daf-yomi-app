import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../../theme';

export function createPersonalStartDafPickerStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      direction: 'rtl',
      maxHeight: 380,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
      direction: 'rtl',
    },
    headerTitleGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    headerIconCircle: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: theme.colors.accentLight,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
    },
    title: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    subtitle: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
      marginBottom: 12,
    },
    closeBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.background,
    },
    grid: {
      gap: 8,
    },
    gridContent: {
      paddingBottom: 16,
      gap: 8,
    },
    cell: {
      flex: 1,
      height: 48,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    cellSelected: {
      borderColor: theme.colors.accent,
      backgroundColor: theme.colors.accentLight,
    },
    cellText: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    cellTextSelected: {
      color: theme.colors.accent,
      fontWeight: '800',
    },
    cellSub: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      marginTop: 1,
    },
    cellSubSelected: {
      color: theme.colors.accent,
      fontWeight: '700',
    },
  });
}

export type PersonalStartDafPickerStyles = ReturnType<typeof createPersonalStartDafPickerStyles>;
