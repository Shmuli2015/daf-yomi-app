import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createReaderSpeechHelpSheetStyles(theme: Theme) {
  const textAlignment = Platform.OS === 'web' ? 'right' : 'left';

  return StyleSheet.create({
    container: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 24,
      gap: 12,
      direction: 'rtl',
    },
    title: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textAlign: textAlignment,
      writingDirection: 'rtl',
      width: '100%',
    },
    body: {
      fontSize: 14,
      lineHeight: 22,
      color: theme.colors.textSecondary,
      textAlign: textAlignment,
      writingDirection: 'rtl',
      width: '100%',
    },
    primaryBtn: {
      alignItems: 'center',
      paddingVertical: 13,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.accent,
    },
    primaryBtnText: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.onAccent,
      writingDirection: 'rtl',
    },
    secondaryBtn: {
      alignItems: 'center',
      paddingVertical: 11,
    },
    secondaryBtnText: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.textMuted,
      writingDirection: 'rtl',
    },
  });
}
