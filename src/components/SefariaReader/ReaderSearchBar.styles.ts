import { Platform, StyleSheet } from 'react-native';
import { LIGHT_THEME, type Theme } from '../../theme';

export function createReaderSearchBarStyles(theme: Theme) {
  const onAccent = LIGHT_THEME.colors.surface;

  return StyleSheet.create({
    wrapper: {
      alignSelf: 'stretch',
      width: '100%',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      paddingHorizontal: 10,
      paddingVertical: 8,
      gap: 6,
    },
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'stretch',
      width: '100%',
      gap: 8,
      direction: 'rtl',
    },
    inputWrap: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.accentLight,
      borderRadius: theme.radius.sm,
      paddingHorizontal: 10,
      minHeight: 36,
      gap: 6,
      direction: 'rtl',
    },
    input: {
      flex: 1,
      width: '100%',
      fontSize: 15,
      color: theme.colors.textPrimary,
      fontWeight: '600',
      textAlign: 'right',
      writingDirection: 'rtl',
      padding: 0,
    },
    counter: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textMuted,
      writingDirection: 'rtl',
      minWidth: 44,
      textAlign: 'center',
    },
    iconBtn: {
      width: 32,
      height: 32,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.accentLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      writingDirection: 'rtl',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      width: '100%',
    },
    optionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      direction: 'rtl',
    },
    toggleChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.accentLight,
    },
    toggleChipActive: {
      backgroundColor: theme.colors.accent,
    },
    toggleChipText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textMuted,
      writingDirection: 'rtl',
    },
    toggleChipTextActive: {
      color: onAccent,
    },
  });
}
