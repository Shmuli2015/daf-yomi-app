import { StyleSheet } from 'react-native';
import type { Theme } from '../theme';

export function createPersonalMasechetPickerModalStyles(theme: Theme) {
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
      minHeight: '60%',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 8,
    },
    title: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    closeButton: {
      padding: 4,
    },
    subtitle: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      paddingHorizontal: 20,
      marginBottom: 16,
      lineHeight: 18,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 40,
    },
    cancelBannerCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16,
      backgroundColor: theme.colors.surface,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1.5,
      borderColor: theme.colors.danger + '60',
    },
    cancelIconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.colors.danger + '15',
      justifyContent: 'center',
      alignItems: 'center',
    },
    cancelTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.colors.danger,
    },
    cancelSubtitle: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    activeSection: {
      marginBottom: 24,
      backgroundColor: theme.colors.surface,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.colors.accent,
    },
    activeMasechetCard: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.colors.background,
      borderRadius: 14,
      padding: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    activeMasechetCardSelected: {
      borderColor: theme.colors.accent,
      backgroundColor: theme.colors.accentLight + '30',
    },
    activeCardLeft: {
      flex: 1,
    },
    activeMasechetName: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    activeProgressText: {
      fontSize: 12,
      color: theme.colors.accent,
      fontWeight: '600',
      marginTop: 2,
    },
    activeCardRight: {
      marginLeft: 10,
    },
    selectedBadge: {
      backgroundColor: theme.colors.accent,
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 10,
    },
    selectedBadgeText: {
      color: theme.colors.white,
      fontSize: 12,
      fontWeight: '700',
    },
    completedBadge: {
      backgroundColor: theme.colors.successLight,
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 10,
    },
    completedBadgeText: {
      color: theme.colors.success,
      fontSize: 12,
      fontWeight: '700',
    },
    selectBtn: {
      backgroundColor: theme.colors.surface,
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    selectBtnText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    masechetCard: {
      width: '48%',
      backgroundColor: theme.colors.background,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 6,
    },
    masechetCardFull: {
      width: '100%',
    },
    masechetCardSelected: {
      borderColor: theme.colors.accent,
      backgroundColor: theme.colors.accentLight,
    },
    masechetCardHasProgress: {
      borderColor: theme.colors.accentBorder,
    },
    masechetCardTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
      alignSelf: 'stretch',
    },
    masechetName: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      flex: 1,
    },
    masechetNameSelected: {
      color: theme.colors.accent,
    },
    pageCount: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
    hasProgressText: {
      fontSize: 12,
      color: theme.colors.accent,
      fontWeight: '700',
    },
  });
}
