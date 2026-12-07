import { StyleSheet } from 'react-native';
import type { Theme } from '../theme';

export function createAppUpdateModalStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      width: '100%',
      alignItems: 'stretch',
    },
    iconWrap: {
      alignSelf: 'center',
      width: 56,
      height: 56,
      borderRadius: 16,
      backgroundColor: theme.colors.accentLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
    },
    title: {
      fontSize: 19,
      fontWeight: '900',
      color: theme.colors.primary,
      textAlign: 'center',
      marginBottom: 10,
    },
    body: {
      fontSize: 14,
      lineHeight: 22,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      fontWeight: '600',
      marginBottom: 12,
    },
    versions: {
      fontSize: 12,
      lineHeight: 18,
      color: theme.colors.textMuted,
      textAlign: 'center',
      fontWeight: '600',
      marginBottom: 12,
    },
    progressTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.border,
      overflow: 'hidden',
      marginBottom: 10,
    },
    progressFill: {
      height: '100%',
      backgroundColor: theme.colors.accent,
      borderRadius: 4,
    },
    progressLabel: {
      fontSize: 12,
      color: theme.colors.textMuted,
      textAlign: 'center',
      fontWeight: '700',
      marginBottom: 8,
    },
    primaryBtn: {
      backgroundColor: theme.colors.accent,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
      marginBottom: 10,
    },
    primaryLabel: {
      color: theme.colors.white,
      fontWeight: '900',
      fontSize: 16,
    },
    secondaryBtn: {
      paddingVertical: 10,
      alignItems: 'center',
    },
    tertiaryBtn: {
      paddingVertical: 4,
      alignItems: 'center',
    },
    secondaryLabel: {
      color: theme.colors.accent,
      fontWeight: '800',
      fontSize: 15,
    },
  });
}
