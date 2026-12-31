import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createReaderSpeechStyles(theme: Theme) {
  const textAlignment = Platform.OS === 'web' ? 'right' : 'left';

  return StyleSheet.create({
    overlay: {
      position: 'absolute',
      left: 0,
      right: 0,
      alignItems: 'center',
      gap: 8,
      zIndex: 100,
      direction: 'rtl',
    },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.full,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 12,
      paddingVertical: 6,
      gap: 8,
      ...theme.shadow.card,
    },
    iconBtn: {
      width: 32,
      height: 32,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      minWidth: 78,
      height: 32,
      backgroundColor: theme.colors.accent,
      borderRadius: theme.radius.full,
      paddingHorizontal: 12,
    },
    primaryBtnText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.onAccent,
      textAlign: textAlignment,
      writingDirection: 'rtl',
    },
    rateBtn: {
      minWidth: 52,
      height: 32,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    rateBtnOpen: {
      backgroundColor: theme.colors.accentLight,
      borderColor: theme.colors.accentBorder,
    },
    chipText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    panel: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: 12,
      gap: 10,
      width: 264,
      ...theme.shadow.card,
    },
    panelSection: {
      gap: 6,
    },
    panelTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textMuted,
      textAlign: textAlignment,
      writingDirection: 'rtl',
      width: '100%',
    },
    chipRow: {
      flexDirection: 'row',
      gap: 6,
    },
    chip: {
      flex: 1,
      height: 34,
      borderRadius: theme.radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.background,
    },
    chipSelected: {
      backgroundColor: theme.colors.accent,
    },
    chipTextSelected: {
      color: theme.colors.onAccent,
    },
    noticeText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    finishedText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textAlign: textAlignment,
      writingDirection: 'rtl',
    },
  });
}

export type ReaderSpeechStyles = ReturnType<typeof createReaderSpeechStyles>;
