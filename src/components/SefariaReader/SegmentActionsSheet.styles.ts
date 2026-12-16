import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createSegmentActionsSheetStyles(theme: Theme) {
  const textAlignment = Platform.OS === 'web' ? 'right' : 'left';

  return StyleSheet.create({
    container: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 24,
      gap: 14,
      direction: 'rtl',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textAlign: textAlignment,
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
    previewBox: {
      padding: 12,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.background,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      gap: 4,
    },
    locationText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.accent,
      textAlign: textAlignment,
      writingDirection: 'rtl',
    },
    previewText: {
      fontSize: 14,
      lineHeight: 22,
      color: theme.colors.textSecondary,
      textAlign: textAlignment,
      writingDirection: 'rtl',
      width: '100%',
    },
    actionsList: {
      gap: 8,
    },
    actionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 13,
      paddingHorizontal: 14,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.background,
      gap: 12,
    },
    actionIconWrap: {
      width: 34,
      height: 34,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.accentLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionTextWrap: {
      flex: 1,
      gap: 2,
    },
    actionTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textAlign: textAlignment,
      writingDirection: 'rtl',
    },
    actionSubtitle: {
      fontSize: 12,
      color: theme.colors.textMuted,
      textAlign: textAlignment,
      writingDirection: 'rtl',
    },
  });
}
