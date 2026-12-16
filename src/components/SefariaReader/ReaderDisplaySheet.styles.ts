import { Platform, StyleSheet } from 'react-native';
import { LIGHT_THEME, type Theme } from '../../theme';

export function createReaderDisplaySheetStyles(theme: Theme) {
  const onAccent = LIGHT_THEME.colors.surface;

  return StyleSheet.create({
    container: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 24,
      gap: 16,
      direction: 'rtl',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    previewCard: {
      padding: 14,
      borderRadius: theme.radius.md,
      borderWidth: 1,
    },
    previewText: {
      width: '100%',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    section: {
      gap: 8,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textMuted,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    resetBtnText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.accent,
    },
    themeRow: {
      flexDirection: 'row',
      gap: 10,
    },
    themeOption: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: theme.radius.md,
      borderWidth: 1.5,
      gap: 6,
    },
    themeOptionText: {
      fontSize: 13,
      fontWeight: '700',
      writingDirection: 'rtl',
    },
    fontSizeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.colors.background,
      borderRadius: theme.radius.md,
      padding: 6,
      direction: 'ltr',
    },
    fontStepBtn: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surface,
    },
    fontStepBtnText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    fontSizeValue: {
      minWidth: 56,
      textAlign: 'center',
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    btnDisabled: {
      opacity: 0.35,
    },
    segmentedRow: {
      flexDirection: 'row',
      backgroundColor: theme.colors.background,
      borderRadius: theme.radius.md,
      padding: 4,
      gap: 4,
    },
    segmentedOption: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      borderRadius: theme.radius.sm,
    },
    segmentedText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textMuted,
      writingDirection: 'rtl',
    },
    segmentedTextActive: {
      color: onAccent,
    },
  });
}
