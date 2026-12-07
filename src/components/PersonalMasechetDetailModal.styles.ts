import { StyleSheet } from 'react-native';
import type { Theme } from '../theme';

export function createPersonalMasechetDetailModalStyles(theme: Theme) {
  return StyleSheet.create({
    modalOverlay: {
      flex: 1,
      direction: 'rtl',
      backgroundColor: theme.colors.overlayStrong,
      justifyContent: 'flex-end',
    },
    container: {
      backgroundColor: theme.colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '90%',
      minHeight: '70%',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 10,
    },
    tagText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.accent,
      textTransform: 'uppercase',
    },
    title: {
      fontSize: 22,
      fontWeight: '900',
      color: theme.colors.textPrimary,
    },
    closeButton: {
      padding: 4,
    },
    headerRightActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    switchMasechetBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingVertical: 6,
      paddingHorizontal: 10,
      backgroundColor: theme.colors.accentLight + '40',
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
    },
    switchMasechetText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.accent,
    },
    statsCard: {
      flexDirection: 'row',
      backgroundColor: theme.colors.surface,
      marginHorizontal: 20,
      borderRadius: 16,
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      marginBottom: 12,
    },
    statBox: {
      flex: 1,
      alignItems: 'center',
    },
    statValue: {
      fontSize: 17,
      fontWeight: '900',
      color: theme.colors.accent,
    },
    statLabel: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      fontWeight: '500',
      marginTop: 2,
    },
    statDivider: {
      width: 1,
      height: '60%',
      backgroundColor: theme.colors.border,
    },
    homeToggleBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 10,
      backgroundColor: theme.colors.accentLight + '40',
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
    },
    homeToggleBtnActive: {
      backgroundColor: theme.colors.accent,
      borderColor: theme.colors.accent,
    },
    homeToggleText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.accent,
    },
    homeToggleTextActive: {
      color: theme.colors.white,
    },
    hintText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 40,
    },
    dafRow: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      gap: 8,
      marginBottom: 8,
    },
    listFooter: {
      height: 24,
    },
    dafCell: {
      borderRadius: 14,
      borderWidth: 1.5,
      justifyContent: 'center',
      alignItems: 'center',
    },
    dafCellDefault: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
    },
    dafCellLearned: {
      backgroundColor: theme.colors.accentLight,
      borderColor: theme.colors.accentBorderStrong,
    },
    dafCellPartial: {
      backgroundColor: theme.colors.accent + '25',
      borderColor: theme.colors.accent + '70',
      borderStyle: 'dashed',
    },
    dafCornerBadge: {
      position: 'absolute',
      top: 2,
      left: 3,
      paddingHorizontal: 3,
      paddingVertical: 1,
      borderRadius: 4,
      backgroundColor: theme.colors.accent,
    },
    dafCornerBadgeText: {
      fontSize: 8,
      fontWeight: '900',
      color: theme.colors.white,
    },
    dafText: {
      fontSize: 15,
      fontWeight: '800',
    },
    dafTextDefault: {
      color: theme.colors.textSecondary,
    },
    dafTextLearned: {
      color: theme.colors.accent,
    },
    dafTextPartial: {
      color: theme.colors.accent,
    },
  });
}
