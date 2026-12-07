import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createTzuratHeaderStyles(theme: Theme, isLandscape: boolean) {
  return StyleSheet.create({
    container: {
      paddingHorizontal: isLandscape ? 10 : 16,
      paddingBottom: isLandscape ? 6 : 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    content: {
      position: 'relative',
      justifyContent: 'center',
      minHeight: isLandscape ? 34 : 40,
    },
    titleBlock: {
      position: 'absolute',
      left: isLandscape ? 80 : 96,
      right: isLandscape ? 80 : 96,
      top: 0,
      bottom: 0,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
    },
    titleChevron: {
      marginTop: 2,
    },
    masechet: {
      color: theme.colors.textPrimary,
      fontSize: isLandscape ? 15 : 17,
      fontWeight: '900',
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    daf: {
      color: theme.colors.textSecondary,
      fontSize: isLandscape ? 12 : 13,
      fontWeight: '700',
      marginTop: 1,
      textAlign: 'center',
      writingDirection: 'rtl',
      width: '100%',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: isLandscape ? 34 : 40,
      zIndex: 2,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: isLandscape ? 4 : 6,
    },
    iconBtn: {
      borderRadius: isLandscape ? 10 : 12,
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    markBtnPending: {
      backgroundColor: theme.colors.accentLight,
      borderColor: theme.colors.accentBorder,
    },
    markBtnLearned: {
      backgroundColor: theme.colors.successLight,
      borderColor: theme.colors.successBorder,
    },
    markBtnPartial: {
      backgroundColor: theme.colors.accentLight,
      borderColor: theme.colors.accent + '50',
    },
  });
}
